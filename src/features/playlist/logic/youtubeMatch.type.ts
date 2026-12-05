/** One song result from YouTube Music's search. */
export interface IYouTubeCandidate {
  videoId: string;
  title: string;
  artist: string;
  durationSeconds: number;
}
