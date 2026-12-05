import type { IShortLink } from "@/features/playlist/server/spotifyShortLink.type";

export interface IShortLinkReaderProps {
  link: IShortLink;
  rawLink: string;
  converting: boolean;
}
