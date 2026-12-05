import Image from "next/image";
import { Suspense } from "react";

import { playlist } from "@/content/playlist";

import { ConvertButton } from "./ConvertButton";
import { ConvertSummary } from "./ConvertSummary";
import { ConvertSummarySkeleton } from "./ConvertSummarySkeleton";
import { playlistResult } from "./PlaylistResult.style";
import type { IPlaylistResultProps } from "./PlaylistResult.type";
import { TrackMatch } from "./TrackMatch";
import { trackMatch } from "./TrackMatch.style";

export function PlaylistResult({ view, rawLink, converting }: IPlaylistResultProps) {
  return (
    <section aria-labelledby="playlist-name" className={playlistResult.base}>
      <header className={playlistResult.header}>
        {view.coverUrl ? (
          <Image
            src={view.coverUrl}
            alt={view.coverAlt}
            width={64}
            height={64}
            className={playlistResult.cover}
          />
        ) : (
          <div aria-hidden="true" className={playlistResult.cover} />
        )}
        <div className={playlistResult.headings}>
          <h2 id="playlist-name" className={playlistResult.name}>
            {view.name}
          </h2>
          <p className={playlistResult.meta}>{view.meta}</p>
        </div>
      </header>

      {view.truncated && <p className={playlistResult.notice}>{playlist.result.truncated}</p>}

      {converting ? (
        // One live region from first paint: the skeleton's text and then the result are swapped inside it,
        // so screen readers announce the result when it streams in.
        <div role="status">
          <Suspense fallback={<ConvertSummarySkeleton />}>
            <ConvertSummary tracks={view.tracks} />
          </Suspense>
        </div>
      ) : (
        <ConvertButton rawLink={rawLink} />
      )}

      <div className={playlistResult.tableFrame}>
        <table className={playlistResult.table}>
          <caption className={playlistResult.caption}>{playlist.result.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col" className={playlistResult.headCell}>
                {playlist.result.columns.position}
              </th>
              <th scope="col" className={playlistResult.headCell}>
                {playlist.result.columns.title}
              </th>
              <th scope="col" className={playlistResult.artistsHeadCell}>
                {playlist.result.columns.artists}
              </th>
              <th scope="col" className={playlistResult.headCell}>
                {playlist.result.columns.duration}
              </th>
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row) => (
              <tr key={row.position} className={playlistResult.row}>
                <td className={playlistResult.numberCell}>{row.position}</td>
                <td className={playlistResult.cell}>
                  {row.title}
                  <span className={playlistResult.artistsInline}>{row.artists}</span>
                  {converting && (
                    <Suspense
                      fallback={
                        <span className={trackMatch.message}>{playlist.convert.matching}</span>
                      }
                    >
                      <TrackMatch
                        title={row.source.title}
                        artists={row.source.artists}
                        durationMs={row.source.durationMs}
                      />
                    </Suspense>
                  )}
                </td>
                <td className={playlistResult.artistsCell}>{row.artists}</td>
                <td className={playlistResult.durationCell}>{row.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
