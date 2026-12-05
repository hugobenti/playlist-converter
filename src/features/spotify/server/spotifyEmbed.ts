import "server-only";

import { cacheLife } from "next/cache";

import { embedPageSchema } from "./spotifyEmbed.schema";
import type { ISpotifyTrack, TEmbedResult } from "./spotifyEmbed.type";

/**
 * Reads a public playlist from Spotify's embed page, the one page that ships the song list in its
 * HTML. This is the only module that knows that page's shape: when Spotify changes it, fix it here.
 */

/** The embed page lists at most this many entries. */
const EMBED_TRACK_LIMIT = 100;

const NEXT_DATA = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/;
const TIMEOUT_MS = 10_000;

/** Cached per playlist id. Network failures throw instead of returning, so they are never cached. */
async function loadEmbed(id: string): Promise<Exclude<TEmbedResult, { kind: "unreachable" }>> {
  "use cache";
  cacheLife("minutes");

  const response = await fetch(`https://open.spotify.com/embed/playlist/${id}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    // eslint-disable-next-line no-restricted-syntax -- developer error, never shown to users
    throw new Error(`Spotify embed answered HTTP ${response.status}`);
  }

  const json = NEXT_DATA.exec(await response.text())?.[1];
  if (!json) {
    console.error("[spotifyEmbed] no __NEXT_DATA__ script in the embed page", { id });
    return { kind: "unreadable" };
  }

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    console.error("[spotifyEmbed] __NEXT_DATA__ is not valid JSON", { id });
    return { kind: "unreadable" };
  }

  const parsed = embedPageSchema.safeParse(data);
  if (!parsed.success) {
    console.error("[spotifyEmbed] embed page shape changed", {
      id,
      // One line per distinct problem: trackList.0.title and trackList.99.title are the same one.
      issues: [
        ...new Set(
          parsed.error.issues.map(
            (issue) =>
              `${issue.path.map((key) => (typeof key === "number" ? "*" : String(key))).join(".")}: ${issue.message}`,
          ),
        ),
      ],
    });
    return { kind: "unreadable" };
  }

  const { status, state } = parsed.data.props.pageProps;
  if (status === 404 || !state) return { kind: "notFound" };

  const entity = state.data.entity;
  const tracks: ISpotifyTrack[] = entity.trackList
    .filter((track) => track.entityType === "track")
    .map((track) => ({
      spotifyId: track.uri.split(":").at(-1) ?? "",
      title: track.title,
      artists: track.subtitle,
      durationMs: track.duration,
    }));

  return {
    kind: "ok",
    playlist: {
      id,
      name: entity.name,
      owner: entity.subtitle,
      coverUrl: entity.coverArt?.sources[0]?.url ?? null,
      tracks,
      truncated: entity.trackList.length >= EMBED_TRACK_LIMIT,
    },
  };
}

/** The playlist behind a Spotify playlist id; never throws. */
export async function readSpotifyPlaylist(id: string): Promise<TEmbedResult> {
  try {
    return await loadEmbed(id);
  } catch (error) {
    console.error("[spotifyEmbed] could not reach Spotify", { id, error });
    return { kind: "unreachable" };
  }
}
