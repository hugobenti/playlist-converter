import type { IYouTubeCandidate } from "./youtubeMatch.type";

/** How many top results are weighed against each other. */
const CANDIDATES_CONSIDERED = 3;
const VERSION_SUFFIX = /\s+-\s+.*$/;
const FEATURING = /\s*[([](?:feat\.?|ft\.|with)\s[^)\]]*[)\]]/gi;

/**
 * The part of a Spotify title worth searching for: "Rio - 2009 Remaster" → "Rio",
 * "Stay (feat. X)" → "Stay". Only the search query uses it; the page keeps Spotify's title.
 */
export function cleanTitle(title: string): string {
  return title.replace(VERSION_SUFFIX, "").replace(FEATURING, "").trim() || title.trim();
}

/** Spotify lists artists as "A, B"; YouTube Music results name the first one. */
export function firstArtist(artists: string): string {
  return artists.split(", ")[0]?.trim() ?? artists;
}

/** "3:30" → 210, "1:02:03" → 3723; null when it isn't a duration. */
export function parseDuration(text: string): number | null {
  if (!/^\d+(?::\d{2}){1,2}$/.test(text)) return null;
  return text.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/**
 * Among the top results, prefer ones by the same artist, then the closest duration. When none is by
 * the same artist, YouTube Music's own first result wins.
 */
export function pickBestMatch(
  candidates: IYouTubeCandidate[],
  artist: string,
  durationMs: number,
): IYouTubeCandidate | null {
  const top = candidates.slice(0, CANDIDATES_CONSIDERED);
  const wanted = artist.toLowerCase();
  const sameArtist = top.filter((candidate) => candidate.artist.toLowerCase().includes(wanted));
  if (sameArtist.length === 0) return top[0] ?? null;

  const seconds = durationMs / 1000;
  return sameArtist.reduce((best, candidate) =>
    Math.abs(candidate.durationSeconds - seconds) < Math.abs(best.durationSeconds - seconds)
      ? candidate
      : best,
  );
}
