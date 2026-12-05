# Playlist Converter

Copy a Spotify playlist into a new YouTube Music playlist.

Next.js (App Router), React, TypeScript and Tailwind CSS. Rules for contributors and AI agents live in
[`AGENTS.md`](./AGENTS.md); read it before changing anything.

AI agents must use the skills vendored in `.agents/skills` (see "Required skills" in `AGENTS.md`).
`next-dev-loop` needs `npm i -g agent-browser@latest`.

## Getting started

Requires Node 22 (`.nvmrc`) and Corepack, which provides the pinned pnpm version.

```bash
corepack enable
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

## Checks

`pnpm verify` runs what CI's `check` job runs (format, lint, typecheck, unused-code scan, isolated
production build).

## Deploying

Production runs on Vercel at https://playlist-converter-hugo.vercel.app (project `playlist-converter`
in `hugo-bentivegnas-projects`, connected to this repo). Every push to `main` deploys production;
every pull request gets a preview deployment.

Set every variable from `.env.example` on Vercel (Production, Preview and Development); the build
fails without them. `NEXT_PUBLIC_SITE_URL` is the production origin with no trailing slash.

## Contributing

`main` is protected: work on a branch, open a pull request, and squash-merge once the `check` job is
green.
