import "server-only";

import { setTimeout as sleep } from "node:timers/promises";

import { cacheLife } from "next/cache";
import { cache } from "react";

import {
  cleanTitle,
  firstArtist,
  parseDuration,
  pickBestMatch,
} from "@/features/playlist/logic/youtubeMatch";
import type { IYouTubeCandidate } from "@/features/playlist/logic/youtubeMatch.type";

import { searchResponseSchema } from "./youtubeMusicSearch.schema";
import type { TSearchResult, TYouTubeMatch } from "./youtubeMusicSearch.type";

/**
 * Finds songs with YouTube Music's own web search (the internal API music.youtube.com calls), with
 * its "Songs" filter so results are audio tracks, not videos. This is the only module that knows
 * that API's shape: when YouTube changes it, fix it here.
 */

const SEARCH_URL = "https://music.youtube.com/youtubei/v1/search?prettyPrint=false";
const CLIENT = { clientName: "WEB_REMIX", clientVersion: "1.20251201.01.00", hl: "en", gl: "US" };
const SONGS_FILTER = "EgWKAQIIAWoKEAkQBRAKEAMQBA%3D%3D";
const VIDEO_ID = /^[\w-]{11}$/;
const TIMEOUT_MS = 10_000;
const MAX_CONCURRENT = 4;
/** YouTube Music refuses (403/429) a few searches in a burst; they pass again a moment later. */
const REFUSED_STATUS: Record<number, true> = { 403: true, 429: true };
const REFUSED_RETRY_DELAY_MS = 1_500;

// At most MAX_CONCURRENT searches in flight per server instance, so a 100-song playlist doesn't
// fire 100 requests at once.
let active = 0;
const waiting: Array<() => void> = [];

async function withSlot<T>(task: () => Promise<T>): Promise<T> {
  if (active >= MAX_CONCURRENT) {
    const { promise, resolve } = Promise.withResolvers<void>();
    waiting.push(resolve);
    await promise;
  }
  active++;
  try {
    return await task();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

function toCandidates(data: unknown): IYouTubeCandidate[] | null {
  const parsed = searchResponseSchema.safeParse(data);
  if (!parsed.success) {
    console.error("[youtubeMusicSearch] search response shape changed", {
      // One line per distinct problem: contents.0.x and contents.9.x are the same one.
      issues: [
        ...new Set(
          parsed.error.issues.map(
            (issue) =>
              `${issue.path.map((key) => (typeof key === "number" ? "*" : String(key))).join(".")}: ${issue.message}`,
          ),
        ),
      ],
    });
    return null;
  }

  const sections =
    parsed.data.contents.tabbedSearchResultsRenderer.tabs[0]?.tabRenderer.content
      ?.sectionListRenderer.contents ?? [];
  const items =
    sections.find((section) => section.musicShelfRenderer)?.musicShelfRenderer?.contents ?? [];

  return items.flatMap(({ musicResponsiveListItemRenderer: item }) => {
    const videoId = item?.playlistItemData?.videoId;
    if (!item || !videoId || !VIDEO_ID.test(videoId)) return [];
    const [titleColumn, detailColumn] = item.flexColumns.map(
      (column) =>
        column.musicResponsiveListItemFlexColumnRenderer.text.runs?.map((run) => run.text) ?? [],
    );
    const durationSeconds = parseDuration(detailColumn?.at(-1) ?? "");
    const artist = detailColumn?.[0];
    if (!titleColumn?.length || !artist || durationSeconds === null) return [];
    return [{ videoId, title: titleColumn.join(""), artist, durationSeconds }];
  });
}

async function search(query: string): Promise<TSearchResult> {
  // The body is read inside the slot and under the same timeout, so a stalled or dropped download
  // throws (never cached) and counts toward the concurrency limit.
  const send = () =>
    withSlot(async () => {
      const response = await fetch(SEARCH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: { client: CLIENT }, query, params: SONGS_FILTER }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      return { status: response.status, ok: response.ok, body: await response.text() };
    });

  let response = await send();
  if (REFUSED_STATUS[response.status]) {
    // Wait outside the concurrency slot, then try once more.
    await sleep(REFUSED_RETRY_DELAY_MS);
    response = await send();
  }
  if (REFUSED_STATUS[response.status]) {
    console.error("[youtubeMusicSearch] search refused", { status: response.status });
    return { kind: "blocked" };
  }
  if (!response.ok) {
    // eslint-disable-next-line no-restricted-syntax -- developer error, never shown to users
    throw new Error(`YouTube Music search answered HTTP ${response.status}`);
  }

  let data: unknown;
  try {
    data = JSON.parse(response.body);
  } catch {
    console.error("[youtubeMusicSearch] search answered with something other than JSON");
    return { kind: "blocked" };
  }

  const candidates = toCandidates(data);
  return candidates ? { kind: "candidates", candidates } : { kind: "unreadable" };
}

/**
 * Cached per query, not per track: two versions of a song ("I'll Take a Melody", 3:50 and 3:44)
 * share one search and each picks its own closest result. Results are kept for weeks, refusals and
 * shape changes for minutes so a fix or an unblock shows up quickly. Network failures throw
 * instead of returning, so they are never cached.
 */
async function searchCached(query: string): Promise<TSearchResult> {
  "use cache";
  const result = await search(query);
  if (result.kind === "candidates") cacheLife("weeks");
  else cacheLife("minutes");
  return result;
}

/** Same-query searches in one request share one promise, before the cache has an entry. */
const searchQuery = cache(searchCached);

/** The YouTube Music song that best matches a Spotify track; never throws. */
export async function findOnYouTubeMusic(
  title: string,
  artists: string,
  durationMs: number,
): Promise<TYouTubeMatch> {
  const artist = firstArtist(artists);
  try {
    const result = await searchQuery(`${cleanTitle(title)} ${artist}`);
    if (result.kind !== "candidates") return result;
    const candidate = pickBestMatch(result.candidates, artist, durationMs);
    return candidate ? { kind: "found", candidate } : { kind: "notFound" };
  } catch (error) {
    console.error("[youtubeMusicSearch] could not reach YouTube Music", { title, error });
    return { kind: "unreachable" };
  }
}
