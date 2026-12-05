import type { IYouTubeCandidate } from "@/features/playlist/logic/youtubeMatch.type";

export type TYouTubeMatch =
  | { kind: "found"; candidate: IYouTubeCandidate }
  | { kind: "notFound" }
  /** 403/429, or a 200 that isn't JSON (a consent or bot-check page). */
  | { kind: "blocked" }
  /** The response no longer has the shape this app reads. */
  | { kind: "unreadable" }
  | { kind: "unreachable" };

/** What a search can return from inside the cache; network failures throw instead. */
export type TCachedYouTubeMatch = Exclude<TYouTubeMatch, { kind: "unreachable" }>;
