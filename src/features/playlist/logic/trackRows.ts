import type { ISpotifyTrack } from "@/features/playlist/server/spotifyEmbed.type";

import type { ITrackRow } from "./trackRows.type";

/** 215000 → "3:35"; 3723000 → "1:02:03". */
function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

export function toTrackRows(tracks: ISpotifyTrack[]): ITrackRow[] {
  return tracks.map((track, index) => ({
    position: index + 1,
    title: track.title,
    artists: track.artists,
    duration: formatDuration(track.durationMs),
    source: track,
  }));
}
