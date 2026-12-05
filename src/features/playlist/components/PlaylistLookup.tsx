import { Suspense } from "react";

import { playlist } from "@/content/playlist";
import { firstParam } from "@/features/shared/utils/searchParam";
import { linkMessage, parsePlaylistLink } from "@/features/playlist/logic/playlistLink";

import { PlaylistForm } from "./PlaylistForm";
import { PlaylistReader } from "./PlaylistReader";
import { PlaylistResultSkeleton } from "./PlaylistResultSkeleton";
import { ShortLinkReader } from "./ShortLinkReader";
import { playlistLookup } from "./PlaylistLookup.style";
import type { IPlaylistLookupProps } from "./PlaylistLookup.type";

export async function PlaylistLookup({ searchParams }: IPlaylistLookupProps) {
  const params = await searchParams;
  const raw = firstParam(params.playlist) ?? "";
  const converting = firstParam(params.convert) === "1";
  const link = parsePlaylistLink(raw);
  const errorKey = linkMessage(link);

  return (
    <div className={playlistLookup.base}>
      <PlaylistForm
        defaultValue={raw}
        error={errorKey ? playlist.linkErrors[errorKey] : undefined}
      />
      {link.kind === "playlist" && (
        <Suspense key={link.id} fallback={<PlaylistResultSkeleton />}>
          <PlaylistReader id={link.id} rawLink={raw} converting={converting} />
        </Suspense>
      )}
      {link.kind === "short" && (
        <Suspense key={link.code} fallback={<PlaylistResultSkeleton />}>
          <ShortLinkReader link={link} rawLink={raw} converting={converting} />
        </Suspense>
      )}
    </div>
  );
}
