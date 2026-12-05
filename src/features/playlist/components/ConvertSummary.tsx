import { playlist } from "@/content/playlist";
import { toConvertSummaryView } from "@/features/playlist/logic/youtubeLinks";
import { matchTrack } from "@/features/playlist/server/matchTrack";

import { convertSummary } from "./ConvertSummary.style";
import type { IConvertSummaryProps } from "./ConvertSummary.type";

export async function ConvertSummary({ tracks }: IConvertSummaryProps) {
  // Same per-request promises as the song rows, so no song is searched twice.
  const matches = await Promise.all(
    tracks.map((track) => matchTrack(track.title, track.artists, track.durationMs)),
  );
  const view = toConvertSummaryView(matches);

  return (
    <section aria-labelledby="convert-summary" className={convertSummary.base}>
      <h3 id="convert-summary" role="status" className={convertSummary.heading}>
        {view.heading}
      </h3>
      {view.links.length > 0 && (
        <>
          <div className={convertSummary.links}>
            {view.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className={convertSummary.link}
              >
                {link.text}
              </a>
            ))}
          </div>
          <p className={convertSummary.note}>{playlist.convert.note}</p>
        </>
      )}
    </section>
  );
}
