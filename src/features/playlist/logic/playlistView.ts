import { playlist as copy } from "@/content/playlist";
import type { ISpotifyPlaylist } from "@/features/playlist/server/spotifyEmbed.type";

import type { IPlaylistView } from "./playlistView.type";
import { toTrackRows } from "./trackRows";

export function toPlaylistView(playlist: ISpotifyPlaylist): IPlaylistView {
  return {
    name: playlist.name,
    meta: copy.result.meta(playlist.owner, playlist.tracks.length),
    coverUrl: playlist.coverUrl,
    coverAlt: copy.result.coverAlt(playlist.name),
    rows: toTrackRows(playlist.tracks),
    tracks: playlist.tracks,
    truncated: playlist.truncated,
  };
}
