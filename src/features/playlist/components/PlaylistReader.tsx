import { playlist } from "@/content/playlist";
import { toPlaylistView } from "@/features/playlist/logic/playlistView";
import { readSpotifyPlaylist } from "@/features/playlist/server/spotifyEmbed";

import { PlaylistResult } from "./PlaylistResult";
import { playlistReader } from "./PlaylistReader.style";
import type { IPlaylistReaderProps } from "./PlaylistReader.type";

export async function PlaylistReader({ id, rawLink, converting }: IPlaylistReaderProps) {
  const result = await readSpotifyPlaylist(id);
  if (result.kind !== "ok") {
    return (
      <p role="status" className={playlistReader.error}>
        {playlist.readErrors[result.kind]}
      </p>
    );
  }
  if (result.playlist.tracks.length === 0) {
    return (
      <p role="status" className={playlistReader.error}>
        {playlist.readErrors.empty}
      </p>
    );
  }
  const view = toPlaylistView(result.playlist);
  return <PlaylistResult view={view} rawLink={rawLink} converting={converting} />;
}
