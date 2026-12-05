import "server-only";

import { cacheLife } from "next/cache";

import { parsePlaylistLink } from "@/features/playlist/logic/playlistLink";

import type { IShortLink, TFollowResult, TShortLinkResult } from "./spotifyShortLink.type";

/**
 * Resolves the short links the Spotify apps share (spotify.link/<code>). Verified 2026-12-05:
 * spotify.link answers 307 to spotify.app.link/<code>, which answers 200 with a Branch page whose
 * "open this link in your browser" anchor holds the open.spotify.com URL. Dead codes redirect to
 * https://open.spotify.com/. Only these three hosts are ever requested.
 */

const ALLOWED_HOSTS: Record<string, true> = {
  "spotify.link": true,
  "spotify.app.link": true,
  "open.spotify.com": true,
};
const MAX_HOPS = 3;
const TIMEOUT_MS = 10_000;
const BROWSER_LINK = /class="secondary-action" href="(https:\/\/open\.spotify\.com\/[^"]+)"/;

async function followShortLink(host: string, code: string): Promise<TFollowResult> {
  let url = new URL(`https://${host}/${code}`);
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    if (url.hostname === "open.spotify.com") break;

    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      url = new URL(location, url);
      if (!Object.hasOwn(ALLOWED_HOSTS, url.hostname)) return { kind: "invalid" };
      continue;
    }
    if (!response.ok) {
      // eslint-disable-next-line no-restricted-syntax -- developer error, never shown to users
      throw new Error(`Spotify short link answered HTTP ${response.status}`);
    }
    const href = BROWSER_LINK.exec(await response.text())?.[1];
    if (!href) {
      // Dead codes redirect to open.spotify.com/ instead, so a 200 without the link means the page changed.
      console.error("[spotifyShortLink] short link page has no open.spotify.com link", {
        host,
        code,
      });
      return { kind: "unreadable" };
    }
    url = new URL(href.replaceAll("&amp;", "&"));
  }

  if (url.hostname !== "open.spotify.com") return { kind: "invalid" };
  const link = parsePlaylistLink(url.href);
  return link.kind === "short" ? { kind: "invalid" } : link;
}

/**
 * Cached per code: a resolved link for hours, an unreadable page for minutes so a fix shows up
 * quickly. Network failures throw instead of returning, so they are never cached.
 */
async function loadShortLink(host: string, code: string): Promise<TFollowResult> {
  "use cache";
  const result = await followShortLink(host, code);
  if (result.kind === "unreadable") cacheLife("minutes");
  else cacheLife("hours");
  return result;
}

/** Where a Spotify short link leads; never throws. */
export async function resolveShortLink({ host, code }: IShortLink): Promise<TShortLinkResult> {
  try {
    return await loadShortLink(host, code);
  } catch (error) {
    console.error("[spotifyShortLink] could not resolve", { host, code, error });
    return { kind: "unreachable" };
  }
}
