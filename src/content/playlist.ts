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
  placeholder: {
    playlistFound: "Playlist found:",
    shortLinkFound:
      "Short links from the Spotify app are coming soon. Paste the full playlist link instead.",
  },
};
