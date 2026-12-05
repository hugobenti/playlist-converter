import type { ITrackRow } from "./trackRows.type";

/** Everything PlaylistResult renders, with copy already filled in. */
export interface IPlaylistView {
  name: string;
  /** "by {owner} · {n} songs" */
  meta: string;
  coverUrl: string | null;
  coverAlt: string;
  rows: ITrackRow[];
  /** True when the embed hit its song limit, so the playlist may be longer. */
  truncated: boolean;
}
