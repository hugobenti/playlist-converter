import { playlist } from "@/content/playlist";

import { playlistResultSkeleton } from "./PlaylistResultSkeleton.style";

export function PlaylistResultSkeleton() {
  return (
    <div aria-busy="true" className={playlistResultSkeleton.base}>
      <p role="status" className={playlistResultSkeleton.label}>
        {playlist.result.loading}
      </p>
      <div className={playlistResultSkeleton.header}>
        <div className={playlistResultSkeleton.cover} />
        <div className={playlistResultSkeleton.lines}>
          <div className={playlistResultSkeleton.title} />
          <div className={playlistResultSkeleton.meta} />
        </div>
      </div>
      <div className={playlistResultSkeleton.table} />
    </div>
  );
}
