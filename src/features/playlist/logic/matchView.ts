import { playlist as copy } from "@/content/playlist";
import type { TYouTubeMatch } from "@/features/playlist/server/youtubeMusicSearch.type";

import type { TMatchView } from "./matchView.type";

/** What a song row shows for its YouTube Music match. */
export function toMatchView(match: TYouTubeMatch): TMatchView {
  if (match.kind !== "found") return { kind: "message", text: copy.convert[match.kind] };
  const { videoId, title, artist } = match.candidate;
  return {
    kind: "link",
    href: `https://music.youtube.com/watch?v=${videoId}`,
    text: copy.convert.matchText(title, artist),
    label: copy.convert.matchLabel(title, artist),
  };
}
