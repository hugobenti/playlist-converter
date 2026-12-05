export interface IYouTubeLink {
  /** 1-based position of the first song in this link, among the songs found. */
  from: number;
  to: number;
  href: string;
}

/** Everything ConvertSummary renders, with copy already filled in. */
export interface IConvertSummaryView {
  heading: string;
  links: Array<{ href: string; text: string; label: string }>;
}
