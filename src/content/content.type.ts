/** Site-wide identity, used by metadata, the manifest, robots, the sitemap and generated images. */
export interface ISiteContent {
  name: string;
  description: string;
  /** Production origin, no trailing slash. */
  url: string;
  author: string;
  /** `<html lang>`. */
  lang: string;
  /** The letter drawn on the generated app icons and social image. */
  monogram: string;
}

/** Copy for the home page. */
export interface IHomeContent {
  h1: string;
  lead: string;
}

/** Copy for the 404 page. */
export interface IStatusPagesContent {
  notFound: { metaTitle: string; h1: string; text: string; home: string };
}

/** Copy for the playlist link form and what it shows under the form. */
export interface IPlaylistContent {
  form: { label: string; placeholder: string; submit: string };
  /** One message per kind of link that isn't a playlist. */
  linkErrors: {
    album: string;
    track: string;
    artist: string;
    episode: string;
    show: string;
    invalid: string;
  };
  /** One message per way reading a playlist can fail. */
  readErrors: {
    notFound: string;
    unreadable: string;
    unreachable: string;
    empty: string;
    shortLinkDead: string;
  };
  result: {
    loading: string;
    meta: (owner: string, songCount: number) => string;
    coverAlt: (name: string) => string;
    truncated: string;
    tableCaption: string;
    columns: { position: string; title: string; artists: string; duration: string };
  };
  /** Convert mode: finding each song on YouTube Music. */
  convert: {
    button: string;
    matching: string;
    notFound: string;
    blocked: string;
    unreadable: string;
    unreachable: string;
    /** The visible match line: "▶ {title} — {artist}". */
    matchText: (title: string, artist: string) => string;
    /** The match link's accessible name. */
    matchLabel: (title: string, artist: string) => string;
    /** While every song is being matched. */
    finding: string;
    summary: (found: number, total: number) => string;
    noneFound: string;
    /** A link's visible text and accessible name. */
    openRange: (from: number, to: number) => string;
    openRangeLabel: (from: number, to: number) => string;
    note: string;
  };
}
