import Image from "next/image";

import { playlist } from "@/content/playlist";
import { Button } from "@/features/shared/components/Button";

import { playlistResult } from "./PlaylistResult.style";
import type { IPlaylistResultProps } from "./PlaylistResult.type";

export function PlaylistResult({ view }: IPlaylistResultProps) {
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

      <div className={playlistResult.convert}>
        <Button type="button" disabled aria-describedby="convert-hint">
          {playlist.result.convert}
        </Button>
        <p id="convert-hint" className={playlistResult.hint}>
          {playlist.result.convertHint}
        </p>
      </div>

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
