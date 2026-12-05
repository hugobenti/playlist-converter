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
}

export type TEmbedResult =
  | { kind: "ok"; playlist: ISpotifyPlaylist }
  | { kind: "notFound" }
  | { kind: "unreadable" }
  | { kind: "unreachable" };
