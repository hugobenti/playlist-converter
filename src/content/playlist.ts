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
  },
  result: {
    loading: "Reading the playlist from Spotify…",
    meta: (owner, count) => `by ${owner} · ${count === 1 ? "1 song" : `${count} songs`}`,
    coverAlt: (name) => `Cover of ${name}`,
    truncated:
      "Spotify only shares the first 100 songs of a playlist, so only these will be converted.",
    convert: "Convert to YouTube",
    convertHint: "Coming in phase 2.",
    tableCaption: "Songs in this playlist",
    columns: { position: "#", title: "Title", artists: "Artists", duration: "Duration" },
  },
  placeholder: {
    shortLinkFound:
      "Short links from the Spotify app are coming soon. Paste the full playlist link instead.",
  },
};
