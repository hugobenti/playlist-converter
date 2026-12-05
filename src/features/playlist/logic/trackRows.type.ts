import type { ISpotifyTrack } from "@/features/playlist/server/spotifyEmbed.type";

export interface ITrackRow {
  /** 1-based. */
  position: number;
  title: string;
  artists: string;
  /** m:ss, or h:mm:ss from one hour. */
  duration: string;
  /** The Spotify track the row shows, for matching it on YouTube Music. */
  source: ISpotifyTrack;
}
