import type { IPlaylistView } from "@/features/playlist/logic/playlistView.type";

export interface IPlaylistResultProps {
  view: IPlaylistView;
  /** The link the user pasted, for the Convert form. */
  rawLink: string;
  /** Convert mode: each row shows its YouTube Music match. */
  converting: boolean;
}
