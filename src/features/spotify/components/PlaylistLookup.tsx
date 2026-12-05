import { playlist } from "@/content/playlist";
import { firstParam } from "@/features/shared/utils/searchParam";
import { linkMessage, parsePlaylistLink } from "@/features/spotify/logic/playlistLink";

import { PlaylistForm } from "./PlaylistForm";
import { playlistLookup } from "./PlaylistLookup.style";
import type { IPlaylistLookupProps } from "./PlaylistLookup.type";

export async function PlaylistLookup({ searchParams }: IPlaylistLookupProps) {
  const raw = firstParam((await searchParams).playlist) ?? "";
  const link = parsePlaylistLink(raw);
  const errorKey = linkMessage(link);

  return (
    <div className={playlistLookup.base}>
      <PlaylistForm
        defaultValue={raw}
        error={errorKey ? playlist.linkErrors[errorKey] : undefined}
      />
      {link.kind === "playlist" && (
        <p className={playlistLookup.placeholder}>
          {playlist.placeholder.playlistFound} <span className={playlistLookup.id}>{link.id}</span>
        </p>
      )}
      {link.kind === "short" && (
        <p className={playlistLookup.placeholder}>{playlist.placeholder.shortLinkFound}</p>
      )}
    </div>
  );
}
