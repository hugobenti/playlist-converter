import { playlist as copy } from "@/content/playlist";
import type { TYouTubeMatch } from "@/features/playlist/server/youtubeMusicSearch.type";

import type { IConvertSummaryView, IYouTubeLink } from "./youtubeLinks.type";

/** YouTube's watch_videos builds a temporary playlist from at most this many videos. */
const YOUTUBE_LINK_SIZE = 50;
const VIDEO_ID = /^[\w-]{11}$/;

/** One temporary-playlist link per group of up to 50 video IDs, in playlist order. */
function toYouTubeLinks(videoIds: string[]): IYouTubeLink[] {
  const invalid = videoIds.find((id) => !VIDEO_ID.test(id));
  if (invalid !== undefined) {
    // eslint-disable-next-line no-restricted-syntax -- developer error, never shown to users
    throw new Error(`Not a YouTube video id: ${invalid}`);
  }
  const links: IYouTubeLink[] = [];
  for (let start = 0; start < videoIds.length; start += YOUTUBE_LINK_SIZE) {
    const chunk = videoIds.slice(start, start + YOUTUBE_LINK_SIZE);
    links.push({
      from: start + 1,
      to: start + chunk.length,
      href: `https://www.youtube.com/watch_videos?video_ids=${chunk.join(",")}`,
    });
  }
  return links;
}

export function toConvertSummaryView(matches: TYouTubeMatch[]): IConvertSummaryView {
  const videoIds = matches.flatMap((match) =>
    match.kind === "found" ? [match.candidate.videoId] : [],
  );
  return {
    heading:
      videoIds.length === 0
        ? copy.convert.noneFound
        : copy.convert.summary(videoIds.length, matches.length),
    links: toYouTubeLinks(videoIds).map(({ from, to, href }) => ({
      href,
      text: copy.convert.openRange(from, to),
      label: copy.convert.openRangeLabel(from, to),
    })),
  };
}
