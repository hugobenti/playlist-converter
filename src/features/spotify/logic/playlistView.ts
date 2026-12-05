import { playlist as copy } from "@/content/playlist";
import { EMBED_TRACK_LIMIT } from "@/features/spotify/server/spotifyEmbed";
import type { ISpotifyPlaylist } from "@/features/spotify/server/spotifyEmbed.type";

import type { IPlaylistView } from "./playlistView.type";
import { toTrackRows } from "./trackRows";

export function toPlaylistView(playlist: ISpotifyPlaylist): IPlaylistView {
  return {
    name: playlist.name,
    meta: copy.result.meta(playlist.owner, playlist.tracks.length),
    coverUrl: playlist.coverUrl,
    coverAlt: copy.result.coverAlt(playlist.name),
    rows: toTrackRows(playlist.tracks),
    truncated: playlist.tracks.length >= EMBED_TRACK_LIMIT,
  };
}
