import { playlist } from "@/content/playlist";
import { resolveShortLink } from "@/features/playlist/server/spotifyShortLink";

import { PlaylistReader } from "./PlaylistReader";
import { playlistReader } from "./PlaylistReader.style";
import type { IShortLinkReaderProps } from "./ShortLinkReader.type";

export async function ShortLinkReader({ link, rawLink, converting }: IShortLinkReaderProps) {
  const target = await resolveShortLink(link);

  if (target.kind === "playlist")
    return <PlaylistReader id={target.id} rawLink={rawLink} converting={converting} />;
  if (target.kind === "wrongType") {
    return (
      <p role="status" className={playlistReader.error}>
        {playlist.linkErrors[target.type]}
      </p>
    );
  }
  if (target.kind === "unreachable" || target.kind === "unreadable") {
    return (
      <p role="status" className={playlistReader.error}>
        {playlist.readErrors[target.kind]}
      </p>
    );
  }
  return (
    <p role="status" className={playlistReader.error}>
      {playlist.readErrors.shortLinkDead}
    </p>
  );
}
