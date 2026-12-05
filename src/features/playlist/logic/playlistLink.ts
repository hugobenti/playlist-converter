import type {
  TLinkErrorKey,
  TPlaylistLink,
  TShortLinkHost,
  TWrongLinkType,
} from "./playlistLink.type";

const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;
const SHORT_CODE = /^[A-Za-z0-9]+$/;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const LOCALE_SEGMENT = /^intl-[a-z]{2}(?:-[a-z]{2,4})?$/i;
const WEB_HOSTS: Record<string, true> = { "open.spotify.com": true, "play.spotify.com": true };
const SHORT_HOSTS: Record<TShortLinkHost, true> = {
  "spotify.link": true,
  "spotify.app.link": true,
};
const WRONG_TYPES: Record<TWrongLinkType, true> = {
  album: true,
  track: true,
  artist: true,
  episode: true,
  show: true,
};

function isShortHost(host: string): host is TShortLinkHost {
  return Object.hasOwn(SHORT_HOSTS, host);
}

function isWrongType(type: string): type is TWrongLinkType {
  return Object.hasOwn(WRONG_TYPES, type);
}

function fromTypeAndId(type: string | undefined, id: string | undefined): TPlaylistLink {
  if (type === "playlist") {
    return id && SPOTIFY_ID.test(id) ? { kind: "playlist", id } : { kind: "invalid" };
  }
  if (type && isWrongType(type)) {
    return { kind: "wrongType", type };
  }
  return { kind: "invalid" };
}

function fromUri(url: URL): TPlaylistLink {
  // spotify:playlist:<id> parses as protocol "spotify:" with pathname "playlist:<id>".
  const [type, id, ...rest] = url.pathname.split(":");
  return rest.length > 0 ? { kind: "invalid" } : fromTypeAndId(type, id);
}

function fromWebUrl(url: URL): TPlaylistLink {
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0] && LOCALE_SEGMENT.test(segments[0])) segments.shift();
  if (segments[0] === "embed") segments.shift();
  // Legacy links: /user/<user>/playlist/<id>.
  if (segments[0] === "user" && segments[2] === "playlist") segments.splice(0, 2);
  return segments.length === 2 ? fromTypeAndId(segments[0], segments[1]) : { kind: "invalid" };
}

function fromShortUrl(host: TShortLinkHost, url: URL): TPlaylistLink {
  const [code, ...rest] = url.pathname.split("/").filter(Boolean);
  return code && rest.length === 0 && SHORT_CODE.test(code)
    ? { kind: "short", host, code }
    : { kind: "invalid" };
}

/** Reads what a pasted Spotify link, URI or bare ID points at. */
export function parsePlaylistLink(input: string): TPlaylistLink {
  const text = input.trim();
  if (text === "") return { kind: "empty" };
  if (SPOTIFY_ID.test(text)) return { kind: "playlist", id: text };

  let url: URL;
  try {
    url = new URL(HAS_SCHEME.test(text) ? text : `https://${text}`);
  } catch {
    return { kind: "invalid" };
  }

  if (url.protocol === "spotify:") return fromUri(url);
  if (url.protocol !== "https:" && url.protocol !== "http:") return { kind: "invalid" };
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (Object.hasOwn(WEB_HOSTS, host)) return fromWebUrl(url);
  if (isShortHost(host)) return fromShortUrl(host, url);
  return { kind: "invalid" };
}

/** The link error to show for a parsed link, or null when there is none. */
export function linkMessage(link: TPlaylistLink): TLinkErrorKey | null {
  if (link.kind === "wrongType") return link.type;
  if (link.kind === "invalid") return "invalid";
  return null;
}
