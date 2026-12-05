# Phase 2: Convert a Playlist to YouTube Links — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After a playlist is read, "Convert to YouTube" finds every song on YouTube Music and gives the user "Open in YouTube" links (temporary playlists, up to 50 songs each). There is still no login anywhere.

**Architecture:**

- Convert is a GET to `/?playlist=<link>&convert=1`.
- Each song row gets its own `<Suspense>` boundary. Its match streams in from a cached server search of YouTube Music's internal web API (`music.youtube.com/youtubei/v1/search`, "Songs" filter).
- A summary block awaits the same per-song matches (deduplicated per request with React `cache()`). It then renders `youtube.com/watch_videos?video_ids=…` links in groups of 50.

**Tech Stack:** Next.js 16 App Router (Cache Components), React 19, TypeScript 6 strict, zod 4, Tailwind v4 tokens.

**Spec:** No separate design doc. The decisions agreed in chat on 2026-12-05 are under "Decisions", and this plan is the spec. Phase 1's plan is `docs/superpowers/plans/2026-12-05-phase-1-playlist-reader.md`.

## Decisions

- **Search source** (Hugo's call): YouTube Music's internal search with no API key, chosen over the official YouTube Data API.
  - It is against YouTube's terms, the same trade-off as the Spotify embed.
  - It may be blocked from Vercel's servers. That is not yet tested; Task 0 plus the smoke check of Task 2 settle it.
- **Result:** temporary playlists via `https://www.youtube.com/watch_videos?video_ids=<id,id,…>` (≤ 50 IDs per link), with no authentication (Hugo's call). Hugo checked that the user can't save the whole playlist at once, only songs one by one. Accepted for now.
- **Matching** (my call, from a 30-song spike on 2026-12-05):
  - Query: the cleaned title plus the first artist.
  - Pick from the top 3 "Songs" results. Prefer results whose artist contains Spotify's first artist (case-insensitive), then the smallest duration difference. If no result matches the artist, take result 1.
  - In the spike, the top result alone was within 10 s for 25/30 songs and the best of 3 for 29/30. No result was the wrong song.
- **Title cleanup** (my call): drop everything from `" - "` on ("- 2009 Remaster", "- From \"Footloose\" Soundtrack", "- Radio Edit"), and drop `(feat. …)`, `[feat. …]`, `(with …)`.
- **Feature folder rename** (my call): `src/features/spotify` becomes `src/features/playlist`.
  - Features may not import each other (AGENTS.md), and the conversion needs Spotify tracks and YouTube search side by side.
  - Spotify and YouTube become sources inside one "playlist conversion" feature: `server/spotify*.ts` and `server/youtubeMusic*.ts`.
- **UI** (my call):
  - The disabled "Convert to YouTube" button becomes a real GET form button.
  - In convert mode:
    - Each song's title cell gets a second line: "▶ {YouTube title} — {artist}", linked to `https://music.youtube.com/watch?v=<id>` in a new tab, or "Not found on YouTube Music".
    - Above the table, a summary says "Found {n} of {m} songs on YouTube Music", followed by one "Open songs {a}–{b} on YouTube" button per group of 50.
  - A note explains that YouTube opens a temporary playlist and that songs are saved from there one by one.
- **Region:** `hl: "en"`, `gl: "US"` for search (my call). Availability in the user's own region may differ.
- **No automated tests** (AGENTS.md). Each task ends with `pnpm verify` plus a manual smoke check.

## Facts verified on 2026-12-05 (fetch from Hugo's network, default Node user agent)

- **Request:** `POST https://music.youtube.com/youtubei/v1/search?prettyPrint=false`
  - Header: `Content-Type: application/json`
  - Body: `{ context: { client: { clientName: "WEB_REMIX", clientVersion: "1.20251201.01.00", hl: "en", gl: "US" } }, query, params: "EgWKAQIIAWoKEAkQBRAKEAMQBA%3D%3D" }`. The `params` value is the "Songs" filter.
  - Answers 200 in about 0.7 s, with no key and no cookies.
- **Results** are at `contents.tabbedSearchResultsRenderer.tabs[0].tabRenderer.content.sectionListRenderer.contents[]`. Take the entry with `musicShelfRenderer`, then its `.contents[].musicResponsiveListItemRenderer`.
- **Fields in each result:**
  - `playlistItemData.videoId`: the 11-character video ID.
  - `flexColumns[0].musicResponsiveListItemFlexColumnRenderer.text.runs[].text`: the title (join the runs).
  - `flexColumns[1]…runs[].text`: `[artist, " • ", album, " • ", "3:30"]`. The first run is the first artist, and the last run is the duration (`m:ss` or `h:mm:ss`).
- **Nonsense queries** still return `contents`; the shelf may be empty or missing.
- **Speed:** 30 searches at 4 concurrent took 5.2 s.

## Global Constraints

- Follow `AGENTS.md`:
  - `.tsx` files are presentation only.
  - Classes go in `X.style.ts`, types in `X.type.ts` (`I`/`T` prefixes), copy in `src/content`.
  - Use token colors only, and no third-party UI kit.
- Server-only modules start with `import "server-only"`.
- **Outbound requests:**
  - Search only ever requests `https://music.youtube.com/youtubei/v1/search`, with a 10 s timeout (`AbortSignal.timeout(10_000)`).
  - At most 4 searches run at once per server instance.
  - Network failures throw inside the cached function, so they are never cached. Phase 1 uses the same pattern.
- **Links the app builds:**
  - Video IDs must match `^[\w-]{11}$` before they go into any link the app builds.
  - Links to YouTube use `target="_blank" rel="noopener noreferrer"`.
- One task = one branch = one PR, ≤ ~20 files, squash-merged after green `check`.

## Review Focus

1. **The same song appears twice in a playlist:** it is searched once per request (React `cache()`) and once across requests (`"use cache"`), and it appears in the links twice. Owned by Tasks 2 and 3.
2. **YouTube Music answers 403/429 or a consent/HTML page (bot block):** each row shows "YouTube Music refused the search", the page never shows a 500, and the summary counts those rows as not found. Owned by Task 1 (result kind) and Task 2 (copy).
3. **YouTube Music changes its response shape:** the zod parse fails, giving "YouTube Music changed its page", one server log line per distinct issue, and a cache lifetime of minutes. Owned by Task 1.
4. **100 songs at once:** no more than 4 searches in flight, rows stream in progressively, and the page stays usable during the roughly 20 s. Owned by Task 2.
5. **Titles with `" - "` that are part of the real name** (for example "Hey Jude - Remastered 2015" versus "Song - Live"): cleanup only affects the query, never the displayed Spotify title. Owned by Task 1.

---

### Task 0 (manual, Hugo): Deploy to Vercel

No PR. It gates Task 2's smoke check: if YouTube Music blocks Vercel's servers, stop and re-plan.

- [ ] Go to https://vercel.com/new and import `hugobenti/playlist-converter`. Framework: Next.js.
- [ ] Set the environment variable `NEXT_PUBLIC_SITE_URL=https://playlist-converter.vercel.app` (or the URL Vercel assigns, with no trailing slash).
- [ ] Deploy `main`. Every PR then gets a preview deployment automatically.

---

### Task 1: Rename the feature, and add YouTube Music search and matching

**Branch:** `feat/youtube-music-search`

**Files:**

- Move: `src/features/spotify/**` → `src/features/playlist/**`, updating imports in `src/app/page.tsx` and inside the feature. Use `git mv`; the contents are unchanged except import paths.
- Create: `src/features/playlist/server/youtubeMusicSearch.ts`, `youtubeMusicSearch.schema.ts`, `youtubeMusicSearch.type.ts`
- Create: `src/features/playlist/logic/youtubeMatch.ts`, `youtubeMatch.type.ts`

**Interfaces:**

- Produces:
  - **`cleanTitle(title: string): string`** and **`firstArtist(artists: string): string`** (the text before the first `", "`), both in `youtubeMatch.ts`.
  - **`pickBestMatch(candidates: IYouTubeCandidate[], artist: string, durationMs: number): IYouTubeCandidate | null`**
    - It applies the rule in Decisions: prefer an artist match, then the smallest `|seconds − durationMs/1000|`.
    - It returns `null` for an empty list.
  - **`IYouTubeCandidate`**: `{ videoId: string; title: string; artist: string; durationSeconds: number }`.
  - **`findOnYouTubeMusic(title: string, artists: string, durationMs: number): Promise<TYouTubeMatch>`** in `youtubeMusicSearch.ts`. Its arguments are primitives, so React `cache()` and `"use cache"` key on them.
  - **`TYouTubeMatch`** is one of:
    - `{ kind: "found"; candidate: IYouTubeCandidate }`
    - `{ kind: "notFound" }`
    - `{ kind: "blocked" }`: HTTP 403 or 429, or a 200 that isn't JSON.
    - `{ kind: "unreadable" }`: a zod failure, logged once per distinct issue path with array indexes collapsed (phase 1's pattern).
    - `{ kind: "unreachable" }`: a network error, a timeout, or another non-2xx status.

- [ ] **Step 1: Rename.** Run `git mv src/features/spotify src/features/playlist`, fix the imports, and run `pnpm verify`. It must exit 0 before any new code.
- [ ] **Step 2: Matching logic** (`youtubeMatch.ts`). Parse durations from `m:ss` or `h:mm:ss`. A candidate with an unparseable duration is dropped.
- [ ] **Step 3: Search.**
  - The schema covers only the fields under "Facts verified", using `z.looseObject`.
  - A result row without `playlistItemData.videoId`, or whose `videoId` fails `^[\w-]{11}$`, is skipped rather than failing the parse.
  - Caching:
    - An inner `"use cache"` function fetches, parses and picks. It calls `cacheLife("weeks")` for `found`/`notFound` and `cacheLife("minutes")` for `unreadable`/`blocked`, with exactly one call per run (`cacheLife` takes literal profiles, so use branches).
    - Network failures throw.
    - The exported function catches them and returns `unreachable`.
  - **Concurrency:** a module-level semaphore with 4 slots wraps the `fetch`.
- [ ] **Step 4: Verify.** Run `pnpm verify`; it must exit 0.
- [ ] **Step 5: Smoke** (throwaway; delete it before committing):
  - Add a temporary route `src/app/dev-search/route.ts` that runs the first 30 tracks of `37i9dQZF1DX4UtSsGT1Sbe` through `findOnYouTubeMusic`.
  - Expected: ≥ 28/30 `found`, with the duration within 15 s for ≥ 27.
  - Run it twice. The second run answers from the cache, in under 1 s.
  - Remove the route.
- [ ] **Step 6: Commit and open the PR** with `feat: find songs on youtube music`.

---

### Task 2: Convert mode with per-song matches

**Branch:** `feat/convert-to-youtube`

**Files:**

- Create: `src/features/playlist/components/ConvertButton.tsx`, `ConvertButton.type.ts`
- Create: `src/features/playlist/components/TrackMatch.tsx`, `TrackMatch.style.ts`, `TrackMatch.type.ts`
- Create: `src/features/playlist/server/matchTrack.ts` (the per-request `cache()` wrapper)
- Modify:
  - `src/features/playlist/components/PlaylistLookup.tsx`: read `convert`, pass it down.
  - `PlaylistReader.tsx`, `PlaylistResult.tsx`, `PlaylistResult.style.ts`, `PlaylistResult.type.ts`
  - `src/features/playlist/logic/playlistView.ts`, `playlistView.type.ts`, `trackRows.ts`, `trackRows.type.ts`: rows carry the source `ISpotifyTrack`.
  - `src/content/playlist.ts`, `src/content/content.type.ts`

**Interfaces:**

- Consumes: `findOnYouTubeMusic`, `TYouTubeMatch`, `ISpotifyTrack`, `Button`, `firstParam`.
- Produces:
  - **`matchTrack = cache((title: string, artists: string, durationMs: number) => findOnYouTubeMusic(title, artists, durationMs))`**, so a song is searched once per request.
  - **`ConvertButton({ rawLink }: IConvertButtonProps)`** renders `<form method="get" action="/">` with hidden inputs `playlist=<rawLink>` and `convert=1`, and a submit `Button` "Convert to YouTube".
  - **`TrackMatch({ title, artists, durationMs }: ITrackMatchProps)`** is an async Server Component. It renders one line:
    - `found`: a link "▶ {candidate.title} — {candidate.artist}".
    - Otherwise the copy for its kind.
  - **`ITrackRow`** gains `source: ISpotifyTrack`.
  - **`PlaylistResult`** gains props `rawLink: string` and `converting: boolean`.

- [ ] **Step 1: Wiring.**
  - `PlaylistLookup` reads `firstParam(params.convert) === "1"` and passes `converting` and `rawLink` through `PlaylistReader` to `PlaylistResult`.
  - When not converting, `PlaylistResult` shows `ConvertButton` in place of the disabled button and hint.
- [ ] **Step 2: Rows.**
  - When converting, each title cell renders `<Suspense fallback={<span>{copy.matching}</span>}><TrackMatch …/></Suspense>` under the title and artists.
  - The fallback copy is "Searching YouTube Music…" in `text-muted`.
- [ ] **Step 3: Copy** (`src/content/playlist.ts`, under `convert`):
  - `matching`: "Searching YouTube Music…"
  - `notFound`: "Not found on YouTube Music"
  - `blocked`: "YouTube Music refused the search"
  - `unreadable`: "YouTube Music changed its page"
  - `unreachable`: "Couldn't reach YouTube Music"
  - `matchLabel(title, artist)`: the accessible name "Open {title} by {artist} on YouTube Music (new tab)"
- [ ] **Step 4: Verify.** Run `pnpm verify`; it must exit 0.
- [ ] **Step 5: Smoke.**
  - **Locally:** All Out 80s with `&convert=1`. Rows fill in progressively. The dev server log shows no more than 4 searches overlapping; time a few rows if needed.
  - **Locally:** a playlist with a song repeated twice. That song is searched once (one log line or fetch per unique song).
  - **On the Vercel preview of this PR** (Task 0): run the same convert. If rows say "refused" or "couldn't reach", **stop**: report to Hugo before Task 3.
- [ ] **Step 6: Commit and open the PR** with `feat: match each song on youtube music`.

---

### Task 3: Summary and "Open in YouTube" links

**Branch:** `feat/youtube-playlist-links`

**Files:**

- Create: `src/features/playlist/logic/youtubeLinks.ts`, `youtubeLinks.type.ts`
- Create: `src/features/playlist/components/ConvertSummary.tsx`, `ConvertSummary.style.ts`, `ConvertSummary.type.ts`, `ConvertSummarySkeleton.tsx`
- Modify: `src/features/playlist/components/PlaylistResult.tsx`, `src/content/playlist.ts`, `src/content/content.type.ts`

**Interfaces:**

- Consumes: `matchTrack`, `TYouTubeMatch`, `ISpotifyTrack`.
- Produces:
  - **`YOUTUBE_LINK_SIZE = 50`**
  - **`toYouTubeLinks(videoIds: string[]): IYouTubeLink[]`**, where `IYouTubeLink = { from: number; to: number; href: string }`.
    - `href` is `https://www.youtube.com/watch_videos?video_ids=${ids.join(",")}`.
    - `from` and `to` are 1-based positions among the found songs.
    - The function throws on an ID failing `^[\w-]{11}$` (developer error; Task 1 already filters these).
  - **`ConvertSummary({ tracks }: IConvertSummaryProps)`** is an async Server Component.
    - It awaits `Promise.all(tracks.map(t => matchTrack(t.title, t.artists, t.durationMs)))`, which reuses the same per-request promises as the rows.
    - It renders "Found {n} of {m} songs on YouTube Music", one button-styled link per chunk ("Open songs {from}–{to} on YouTube", new tab), and the note.

- [ ] **Step 1: `toYouTubeLinks`.**
- [ ] **Step 2: `ConvertSummary`.**
  - In convert mode, it renders above the table inside `<Suspense fallback={<ConvertSummarySkeleton/>}>`. The skeleton text is "Finding your songs on YouTube Music…" with `role="status"`.
  - Zero found: "None of these songs were found on YouTube Music." and no links.
  - Note copy: "YouTube opens these as a temporary playlist. To keep songs, add them to one of your playlists from there."
- [ ] **Step 3: Verify.** Run `pnpm verify`; it must exit 0.
- [ ] **Step 4: Smoke.**
  - All Out 80s: 2 links (1–50, 51–{n}). Each opens YouTube with a `list=TLGG…` playlist starting at song 1 of that chunk.
  - A 50-song playlist: 1 link.
  - The rows and the summary agree on counts.
  - Repeat on the Vercel preview.
- [ ] **Step 5: Commit and open the PR** with `feat: open converted playlists on youtube`.

---

## Later (not in this plan)

- A real playlist on Hugo's channel (official API, server-side OAuth) that the user saves in one click.
- An official YouTube Data API fallback if YouTube Music's search gets blocked.
