# Phase 1: Read a Spotify Playlist from Its Link — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Anyone pastes a public Spotify playlist link and sees its name, cover and song list (title, artists, duration), with no login anywhere. Phase 2 turns that list into YouTube playlist links.

**Architecture:**

- The page is one GET form. Submitting sends the user to `/?playlist=<pasted text>`.
- A Server Component parses the link and fetches Spotify's public embed page (`open.spotify.com/embed/playlist/<id>`). It reads the `__NEXT_DATA__` JSON, validates it with zod, and renders the list. The fetch is cached for a few minutes with `"use cache"`.
- No client components, no cookies, no secrets, no environment variables beyond the existing one.

**Tech Stack:** Next.js 16 App Router (Cache Components), React 19, TypeScript 6 strict, zod 4, Tailwind v4 tokens.

**Spec:** No separate design doc. The decisions agreed in chat on 2026-12-05 are under "Decisions", and this plan is the spec.

## Decisions

- **No authentication anywhere** (Hugo's call). This replaces the earlier Spotify-login plan.
- **Spotify source: the embed page.** Hugo accepted the trade-offs: it is against Spotify's User Guidelines (item 5), and `robots.txt` has `Disallow: /embed/`. It may break when Spotify changes the page, it covers public playlists only, and the embed returns at most 100 songs.
- **All embed parsing lives in one module** (`src/features/spotify/server/spotifyEmbed.ts` plus its schema). A Spotify page change is a one-file fix. A schema mismatch is reported as "Spotify changed its page", never as a crash.
- **YouTube side (phase 2):** the temporary `youtube.com/watch_videos?video_ids=…` link, at most 50 songs per link, with no authentication (Hugo's call).
  - Hugo checked it: the temporary playlist plays, but it can't be saved as a whole. Songs must be added to a playlist one by one. That is accepted for now.
  - Later improvement: the server creates a real playlist on Hugo's own channel, which the user saves in one click.
  - Still open for phase 2: how songs are found on YouTube. The official search API key allows ~100 calls a day per app, shared by all users.
- **UI (my call):**
  - The two connection cards from the earlier plan are gone, since nothing connects any more.
  - The page has the h1 and lead, a link field with a "Read playlist" button, then the result: cover, name, owner, song count and a song table.
  - A disabled "Convert to YouTube" button carries the hint "Coming in phase 2".
- **No automated tests** (AGENTS.md). Each task ends with `pnpm verify` plus a manual smoke check.

## Facts verified on 2026-12-05 (curl / fetch, default Node user agent)

- `GET https://open.spotify.com/embed/playlist/<id>` returns 200 HTML with `<script id="__NEXT_DATA__" type="application/json">`. The data is at `props.pageProps.state.data.entity`:
  - `entity.name`: string.
  - `entity.subtitle`: string (owner name, for example `"Spotify"`).
  - `entity.coverArt.sources`: `{ url }[]`, hosted on `i.scdn.co`.
  - `entity.trackList`: `{ uri: "spotify:track:<id>"; title: string; subtitle: string /* artists */; duration: number /* ms */; entityType: "track" | …; isPlayable: boolean }[]`.
- `trackList` length was 50 for a 50-song playlist and exactly 100 for a larger one, so the cap is 100.
- **Unknown playlist IDs also answer HTTP 200.** The page then has `props.pageProps.status === 404` and no `state`.
- The normal page `open.spotify.com/playlist/<id>` has no song data in its HTML, so it is not usable.
- `spotify.link/…` short links answer `307` with a `Location` on `open.spotify.com`.

## Global Constraints

- Follow `AGENTS.md`:
  - `.tsx` files are presentation only.
  - Classes go in `X.style.ts`, types in `X.type.ts` (`I`/`T` prefixes), copy in `src/content`.
  - Use token colors only, and no third-party UI kit.
- Feature boundaries: `src/features/shared` ← `src/features/spotify`, `src/features/home` ← `src/app`. `src/app/page.tsx` composes features, and features never import each other.
- Server-only modules start with `import "server-only"`, which is a new dependency added in Task 2.
- **Outbound requests:**
  - The server only ever requests `https://open.spotify.com/embed/playlist/<22-char base62 id>`.
  - For short links, it also requests `https://spotify.link/<code>` and `https://spotify.app.link/<code>`.
  - Never fetch a user-supplied URL as is. Rebuild the URL from the parsed ID or code.
- One task = one branch = one PR, ≤ ~20 files, squash-merged after green `check`.
- User-facing copy lives in `src/content/playlist.ts`. Developer errors use the `eslint-disable-next-line no-restricted-syntax -- developer error, never shown to users` comment, as in `themeTokens.ts`.

## Review Focus

1. **Every shape of link people paste:**
   - `https://open.spotify.com/playlist/<id>?si=…`
   - `https://open.spotify.com/intl-pt/playlist/<id>`
   - `spotify:playlist:<id>`
   - a bare ID
   - surrounding whitespace
   - a mobile short link `https://spotify.link/<code>`

   All of these resolve to the same playlist. Owned by Tasks 1 and 3.

2. **Album, track, artist or non-Spotify links:** a specific message ("That's an album link…"), not a generic failure. Owned by Task 1.
3. **Unknown or private playlist:** the embed answers 200 with `status: 404`, and the page says "Playlist not found or private", not "Spotify changed its page". Owned by Task 2.
4. **Spotify changes its page:** the zod parse fails and a clear "can't read Spotify right now" message shows. The server logs the zod issue path, and the page never shows a 500. Owned by Task 2.
5. **Playlist with more than 100 songs:** a notice says only the first 100 are listed, shown whenever exactly 100 come back. Owned by Task 2.

---

### Task 1: Link form and link parsing

**Branch:** `feat/playlist-link-form`

**Files:**

- Create: `src/features/shared/components/Button.tsx`, `Button.style.ts`, `Button.type.ts`
- Create: `src/features/shared/components/TextField.tsx`, `TextField.style.ts`, `TextField.type.ts`
- Create: `src/features/shared/utils/searchParam.ts`
- Create: `src/features/spotify/logic/playlistLink.ts`, `playlistLink.type.ts`
- Create: `src/features/spotify/components/PlaylistForm.tsx`, `PlaylistForm.style.ts`, `PlaylistForm.type.ts`, `PlaylistLookup.tsx`
- Modify: `src/features/home/components/HomeScreen.tsx`, `HomeScreen.style.ts`
- Create: `src/features/home/components/HomeScreen.type.ts`
- Create: `src/content/playlist.ts`
- Modify: `src/content/home.ts`, `src/content/content.type.ts`, `src/app/page.tsx`

**Interfaces:**

- Produces:
  - **`Button`**: `Button(props: TButtonProps)` wraps `<button>` (`type`, `disabled?`, `variant?: keyof typeof button.variant` with `primary` and `secondary`, `className?`, `children`, `aria-describedby?`).
  - **`TextField`**: `TextField(props: TTextFieldProps)` renders a visible `<label>` and an `<input>` (`name`, `label`, `defaultValue?`, `placeholder?`, `error?: string`). When `error` is set, the input gets `aria-invalid` and `aria-describedby` pointing at the error text.
  - **`searchParam.ts`**: `firstParam(value: string | string[] | undefined): string | undefined`.
  - **`playlistLink.ts`**: `parsePlaylistLink(input: string): TPlaylistLink`, where `TPlaylistLink` is one of:
    - `{ kind: "playlist"; id: string }`
    - `{ kind: "short"; host: "spotify.link" | "spotify.app.link"; code: string }`
    - `{ kind: "wrongType"; type: "album" | "track" | "artist" | "episode" | "show" }`
    - `{ kind: "invalid" }`
    - `{ kind: "empty" }`
  - **`HomeScreen`**: `HomeScreen({ children }: IHomeScreenProps)` renders the h1, the lead, and `children` below them.
  - **`PlaylistLookup`**: `PlaylistLookup({ searchParams }: { searchParams: PageProps<"/">["searchParams"] })`, an async Server Component.
    - It awaits the params, runs `parsePlaylistLink(firstParam(params.playlist) ?? "")`, and renders `PlaylistForm` followed by the outcome.
    - `page.tsx` renders `<HomeScreen><Suspense fallback={<PlaylistForm />}><PlaylistLookup searchParams={searchParams} /></Suspense></HomeScreen>` (Cache Components needs the boundary).
  - **`linkMessage(link: TPlaylistLink): keyof IPlaylistContent["linkErrors"] | null`** in `playlistLink.ts` picks the copy key, and the component renders the copy.
  - **`PlaylistForm`**: `PlaylistForm({ defaultValue, error }: IPlaylistFormProps)` renders `<form method="get" action="/">` with a `TextField name="playlist"` and a `Button type="submit"`.

- [ ] **Step 1: `parsePlaylistLink`.**
  - Trim the input.
  - An ID is `^[A-Za-z0-9]{22}$`.
  - Accept these forms:
    - `open.spotify.com` with or without `https://` or `www.`
    - an optional `/intl-xx/` segment
    - `/playlist/<id>` with any query
    - `spotify:playlist:<id>`
    - a bare ID
  - Album, track, artist, episode and show paths or URIs become `wrongType`.
  - `spotify.link/<code>` and `spotify.app.link/<code>` become `short` (the code is `[A-Za-z0-9]+`).
  - Anything else is `invalid`. An empty string is `empty`.
  - Use the `URL` constructor, not ad-hoc string splitting.
- [ ] **Step 2: Primitives and form.**
  - Focus ring: `focus-visible:outline-focus`.
  - The disabled `Button` uses token colors that keep AA contrast.
  - The `TextField` error text uses `text-danger`. Add the token in `globals.css` for light and dark only if it's missing, with AA against `bg`.
- [ ] **Step 3: Page.**
  - `PlaylistLookup` keeps the submitted value in the field.
  - Under the form it shows:
    - `empty`: nothing.
    - `wrongType`: "That's a Spotify {type} link. Paste a playlist link."
    - `invalid`: "That doesn't look like a Spotify playlist link."
    - `playlist` or `short`: a placeholder line, "Playlist {id} found." Task 2 replaces it.
- [ ] **Step 4: Verify.** Run `pnpm verify`; it must exit 0.
- [ ] **Step 5: Smoke.**
  - Run `pnpm dev` and use `next-dev-loop`.
  - Submit each link shape from Review Focus 1 (except the short link, which is Task 3) and each wrong-type link from Review Focus 2. Check the messages and that the URL becomes `/?playlist=…`.
  - Keyboard: the field and the button are reachable, and Enter submits.
  - Check at 375 px and in dark mode.
- [ ] **Step 6: Commit and open the PR** with `feat: playlist link form and parsing`.

---

### Task 2: Read the playlist from Spotify's embed page

**Branch:** `feat/spotify-embed-reader`

**Files:**

- Modify: `package.json` / `pnpm-lock.yaml` (add `server-only`)
- Create: `src/features/spotify/server/spotifyEmbed.ts`, `spotifyEmbed.schema.ts`, `spotifyEmbed.type.ts`
- Create: `src/features/spotify/logic/trackRows.ts`, `trackRows.type.ts`
- Create: `src/features/spotify/components/PlaylistResult.tsx`, `PlaylistResult.style.ts`, `PlaylistResult.type.ts`, `PlaylistResultSkeleton.tsx`
- Modify: `src/features/spotify/components/PlaylistLookup.tsx`, `src/content/playlist.ts`, `src/content/content.type.ts`, `next.config.ts`

**Interfaces:**

- Consumes: `parsePlaylistLink`, `TPlaylistLink`, `PlaylistLookup`, `Button`.
- Produces:
  - **`readSpotifyPlaylist(id: string): Promise<TEmbedResult>`**
    - It is `"use cache"` with `cacheLife("minutes")`. The cache key is the ID, which is not sensitive.
    - It fetches `https://open.spotify.com/embed/playlist/${id}`, extracts the `__NEXT_DATA__` JSON and validates it with `embedSchema`.
    - It never throws for expected outcomes.
  - **`TEmbedResult`** is one of:
    - `{ kind: "ok"; playlist: ISpotifyPlaylist }`
    - `{ kind: "notFound" }`: `pageProps.status === 404`, or no `state`.
    - `{ kind: "unreadable" }`: no `__NEXT_DATA__`, or a zod failure. It logs `console.error` with the zod issue paths.
    - `{ kind: "unreachable" }`: a network error, a non-200 response, or a 10 s timeout via `AbortSignal.timeout(10_000)`.
  - **`ISpotifyPlaylist`**: `{ id; name: string; owner: string; coverUrl: string | null; tracks: ISpotifyTrack[] }`.
  - **`ISpotifyTrack`**: `{ spotifyId: string; title: string; artists: string; durationMs: number }`. Only `entityType === "track"` items are kept.
  - **`EMBED_TRACK_LIMIT = 100`**.
  - **`toTrackRows(tracks: ISpotifyTrack[]): ITrackRow[]`**, where `ITrackRow = { position: number; title: string; artists: string; duration: string }`. `duration` is `m:ss`, or `h:mm:ss` when ≥ 1 h. Phase 2 consumes `ISpotifyTrack[]` directly.

- [ ] **Step 1: Schema.**
  - `spotifyEmbed.schema.ts` declares only the fields listed under "Facts verified", using `z.looseObject` so new Spotify fields don't fail validation.
  - A missing `coverArt` gives `coverUrl: null`.
  - The playlist ID comes from the input, not from the page.
- [ ] **Step 2: `readSpotifyPlaylist`.** Extract the JSON with a regex on the `__NEXT_DATA__` script tag. No HTML parser dependency is needed.
- [ ] **Step 3: `PlaylistResult`.**
  - Header: the cover (64 px `next/image`; `remotePatterns`: `i.scdn.co`, `mosaic.scdn.co`, `**.spotifycdn.com`), the name, "by {owner}" and "{n} songs".
  - When `tracks.length === EMBED_TRACK_LIMIT`, show an info notice: "Spotify only shares the first 100 songs of a playlist, so only these will be converted."
  - A `<table>` with a visually hidden `<caption>` and columns #, Title, Artists, Duration. It scrolls horizontally inside its own container below `sm`.
  - A disabled `Button` "Convert to YouTube", with the hint "Coming in phase 2" linked via `aria-describedby`.
  - Messages:
    - `notFound`: "Playlist not found or private. Only public playlists can be read."
    - `unreadable`: "Spotify changed its page and we can't read it right now. Try again later."
    - `unreachable`: "Couldn't reach Spotify. Try again in a moment."
    - A playlist with zero tracks: "This playlist has no songs."
- [ ] **Step 4: Lookup.**
  - For `kind: "playlist"`, `PlaylistLookup` renders `<Suspense fallback={<PlaylistResultSkeleton/>}>` around an async component that awaits `readSpotifyPlaylist`. This replaces the Task 1 placeholder.
  - `short` still shows the placeholder until Task 3.
- [ ] **Step 5: Verify.** Run `pnpm verify`; it must exit 0.
- [ ] **Step 6: Smoke.**
  - A 50-song playlist (`37i9dQZF1DXcBWIGoYBM5M`): 50 rows, no notice.
  - A larger one (`37i9dQZF1DX4UtSsGT1Sbe`): 100 rows plus the notice.
  - A user-made public playlist of Hugo's: rows match Spotify.
  - `0000000000000000000000`: the not-found message.
  - Temporarily break the schema (rename one required field): the "Spotify changed its page" message shows and the server log shows the issue path. Revert.
  - Offline (disable the network): the unreachable message.
- [ ] **Step 7: Commit and open the PR** with `feat: read spotify playlists from the public embed`.

---

### Task 3: Mobile share short links

**Branch:** `feat/spotify-short-links`

**Files:**

- Create: `src/features/spotify/server/spotifyShortLink.ts`
- Modify: `src/features/spotify/components/PlaylistLookup.tsx`, `src/content/playlist.ts`, `src/content/content.type.ts`

**Interfaces:**

- Consumes: `TPlaylistLink` (`kind: "short"`), `parsePlaylistLink`, `readSpotifyPlaylist`.
- Produces:
  - **`resolveShortLink(link: { host: "spotify.link" | "spotify.app.link"; code: string }): Promise<TPlaylistLink>`**
    - It is `"use cache"` with `cacheLife("hours")`.
    - It fetches `https://${host}/${code}` with `redirect: "manual"` and a 10 s timeout.
    - It feeds the `Location` header through `parsePlaylistLink`, and accepts the result only when the `Location` host is `open.spotify.com`.
    - At most 3 redirect hops are followed, each checked against the allowed hosts.
    - It returns `{ kind: "invalid" }` otherwise.

- [ ] **Step 1: Implement `resolveShortLink`.** Never fetch a host outside `spotify.link`, `spotify.app.link` and `open.spotify.com`.
- [ ] **Step 2: Lookup.**
  - `kind: "short"` resolves first, then follows the same path as `playlist`.
  - A short link pointing to an album or track shows the Task 1 `wrongType` message.
  - A dead short link shows "That short link didn't lead to a Spotify playlist."
- [ ] **Step 3: Verify.** Run `pnpm verify`; it must exit 0.
- [ ] **Step 4: Smoke.**
  - Share a playlist from the Spotify mobile app ("Copy link"), paste it, and the playlist loads.
  - A short link for a song shows the `wrongType` message.
  - `https://spotify.link/doesnotexist000` shows the dead-link message.
- [ ] **Step 5: Commit and open the PR** with `feat: accept spotify mobile short links`.

---

## Phase 2 (separate plan, after one decision)

- Find each `ISpotifyTrack` on YouTube. **Open decision:** the official search API key at ~100 searches/day shared by all users, or an alternative.
- Clean titles before searching (" - 2009 Remaster", "(feat. …)").
- Chunk video IDs into groups of 50, producing `https://www.youtube.com/watch_videos?video_ids=…` links.
- The "Convert to YouTube" button becomes the result list of "Open in YouTube" links.
- **Checked (Hugo, 2026-12-05):** the temporary playlist (`TLGG…`) can't be saved as a whole; songs can only be added one by one. Accepted for now. Later improvement: a real playlist created on Hugo's channel.
