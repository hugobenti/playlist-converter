import type { IYouTubeCandidate } from "./youtubeMatch.type";

/** How many top results are weighed against each other. */
const CANDIDATES_CONSIDERED = 3;
/** A result by another artist only counts when it is this close in length: same song, other credit. */
const OTHER_ARTIST_MAX_DIFF_SECONDS = 15;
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

/** Lowercase, accents and punctuation removed: "Bobby \"Boris\" Pickett" → "bobby boris pickett". */
function normalizeName(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Among the top results, prefer ones by the same artist, then the closest duration. When none is by
 * the same artist, YouTube Music's first result counts only if its length is close; otherwise the
 * song is treated as missing, since YouTube Music always returns something, even for nonsense.
 */
export function pickBestMatch(
  candidates: IYouTubeCandidate[],
  artist: string,
  durationMs: number,
): IYouTubeCandidate | null {
  const top = candidates.slice(0, CANDIDATES_CONSIDERED);
  const seconds = durationMs / 1000;
  const wanted = normalizeName(artist);
  const sameArtist = top.filter((candidate) => normalizeName(candidate.artist).includes(wanted));
  if (sameArtist.length === 0) {
    const first = top[0];
    return first && Math.abs(first.durationSeconds - seconds) <= OTHER_ARTIST_MAX_DIFF_SECONDS
      ? first
      : null;
  }

  return sameArtist.reduce((best, candidate) =>
    Math.abs(candidate.durationSeconds - seconds) < Math.abs(best.durationSeconds - seconds)
      ? candidate
      : best,
  );
}
