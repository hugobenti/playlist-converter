import type { IPlaylistContent } from "@/content/content.type";

export type TWrongLinkType = "album" | "track" | "artist" | "episode" | "show";

export type TShortLinkHost = "spotify.link" | "spotify.app.link";

/** What a pasted Spotify link points at. */
export type TPlaylistLink =
  | { kind: "playlist"; id: string }
  | { kind: "short"; host: TShortLinkHost; code: string }
  | { kind: "wrongType"; type: TWrongLinkType }
  | { kind: "invalid" }
  | { kind: "empty" };

/** Keys of the link error copy in src/content/playlist.ts; one per wrong link type, plus "invalid". */
export type TLinkErrorKey = keyof IPlaylistContent["linkErrors"];
