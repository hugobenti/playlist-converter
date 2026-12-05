import { playlist } from "@/content/playlist";
import { resolveShortLink } from "@/features/spotify/server/spotifyShortLink";

import { PlaylistReader } from "./PlaylistReader";
import { playlistReader } from "./PlaylistReader.style";
import type { IShortLinkReaderProps } from "./ShortLinkReader.type";

export async function ShortLinkReader({ link }: IShortLinkReaderProps) {
  const target = await resolveShortLink(link);

  if (target.kind === "playlist") return <PlaylistReader id={target.id} />;
  if (target.kind === "wrongType") {
    return <p className={playlistReader.error}>{playlist.linkErrors[target.type]}</p>;
  }
  if (target.kind === "unreachable") {
    return <p className={playlistReader.error}>{playlist.readErrors.unreachable}</p>;
  }
  return <p className={playlistReader.error}>{playlist.readErrors.shortLinkDead}</p>;
}
