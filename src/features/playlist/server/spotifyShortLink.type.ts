import type { TPlaylistLink, TShortLinkHost } from "@/features/playlist/logic/playlistLink.type";

export interface IShortLink {
  host: TShortLinkHost;
  code: string;
}

/** What following a short link found; "unreadable" means the short link page changed shape. */
export type TFollowResult = TPlaylistLink | { kind: "unreadable" };

/** Where a short link leads, or why it couldn't be found out. */
export type TShortLinkResult = TFollowResult | { kind: "unreachable" };
