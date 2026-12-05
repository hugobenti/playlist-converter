import type { TPlaylistLink, TShortLinkHost } from "@/features/spotify/logic/playlistLink.type";

export interface IShortLink {
  host: TShortLinkHost;
  code: string;
}

/** Where a short link leads, or that Spotify couldn't be reached to find out. */
export type TShortLinkResult = TPlaylistLink | { kind: "unreachable" };
