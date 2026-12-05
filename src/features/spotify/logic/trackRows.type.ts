export interface ITrackRow {
  /** 1-based. */
  position: number;
  title: string;
  artists: string;
  /** m:ss, or h:mm:ss from one hour. */
  duration: string;
}
