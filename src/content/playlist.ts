import type { IPlaylistContent } from "./content.type";

export const playlist: IPlaylistContent = {
  form: {
    label: "Spotify playlist link",
    placeholder: "https://open.spotify.com/playlist/…",
    submit: "Read playlist",
  },
  linkErrors: {
    album: "That's a Spotify album link. Paste a playlist link.",
    track: "That's a Spotify song link. Paste a playlist link.",
    artist: "That's a Spotify artist link. Paste a playlist link.",
    episode: "That's a Spotify podcast episode link. Paste a playlist link.",
    show: "That's a Spotify podcast link. Paste a playlist link.",
    invalid: "That doesn't look like a Spotify playlist link.",
  },
  readErrors: {
    notFound: "Playlist not found or private. Only public playlists can be read.",
    unreadable: "Spotify changed its page and we can't read it right now. Try again later.",
    unreachable: "Couldn't reach Spotify. Try again in a moment.",
    empty: "This playlist has no songs.",
    shortLinkDead: "That short link didn't lead to a Spotify playlist.",
  },
  result: {
    loading: "Reading the playlist from Spotify…",
    meta: (owner, count) => `by ${owner} · ${count === 1 ? "1 song" : `${count} songs`}`,
    coverAlt: (name) => `Cover of ${name}`,
    truncated:
      "Spotify only shares the first 100 songs of a playlist, so only these will be converted.",
    tableCaption: "Songs in this playlist",
    columns: { position: "#", title: "Title", artists: "Artists", duration: "Duration" },
  },
  convert: {
    button: "Convert to YouTube",
    matching: "Searching YouTube Music…",
    notFound: "Not found on YouTube Music",
    blocked: "YouTube Music refused the search",
    unreadable: "YouTube Music changed its page",
    unreachable: "Couldn't reach YouTube Music",
    matchText: (title, artist) => `▶ ${title} — ${artist}`,
    matchLabel: (title, artist) => `Open ${title} by ${artist} on YouTube Music (new tab)`,
    finding: "Finding your songs on YouTube Music…",
    summary: (found, total) => `Found ${found} of ${total} songs on YouTube Music`,
    noneFound: "None of these songs were found on YouTube Music.",
    openRange: (from, to) => `Open songs ${from}–${to} on YouTube`,
    openRangeLabel: (from, to) => `Open songs ${from} to ${to} on YouTube (new tab)`,
    note: "YouTube opens these as a temporary playlist. To keep songs, add them to one of your playlists from there.",
  },
};
