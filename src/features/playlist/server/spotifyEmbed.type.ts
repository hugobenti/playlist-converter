export interface ISpotifyTrack {
  spotifyId: string;
  title: string;
  /** Artist names as Spotify shows them, comma-separated. */
  artists: string;
  durationMs: number;
}

export interface ISpotifyPlaylist {
  id: string;
  name: string;
  owner: string;
  coverUrl: string | null;
  tracks: ISpotifyTrack[];
  /** The embed hit its 100-entry limit (counted before episodes are dropped), so the playlist may be longer. */
  truncated: boolean;
}

export type TEmbedResult =
  | { kind: "ok"; playlist: ISpotifyPlaylist }
  | { kind: "notFound" }
  | { kind: "unreadable" }
  | { kind: "unreachable" };
