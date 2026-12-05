import type { ISpotifyTrack } from "@/features/playlist/server/spotifyEmbed.type";

import type { ITrackRow } from "./trackRows.type";

/** Everything PlaylistResult renders, with copy already filled in. */
export interface IPlaylistView {
  name: string;
  /** "by {owner} · {n} songs" */
  meta: string;
  coverUrl: string | null;
  coverAlt: string;
  rows: ITrackRow[];
  /** The playlist's songs, for converting them. */
  tracks: ISpotifyTrack[];
  /** The embed hit its limit, so the playlist may be longer. */
  truncated: boolean;
}
