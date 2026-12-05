## What and why

<!-- One or two sentences: the change and the reason for it. Link the issue or spec if there is one. -->

## How to check it

<!-- Steps or the page to open. Screenshots at desktop and phone width for UI changes. -->

## Checklist

- [ ] Branch is small (≤ ~20 files) and does one stage of work
- [ ] `pnpm verify` passes (format, lint, typecheck, knip, isolated build)
- [ ] Copy lives in `src/content`; colors come from tokens with WCAG AA contrast
- [ ] New environment variables are in `src/env.ts`, `.env.example`, CI and the hosting provider
- [ ] `AGENTS.md` updated if a rule, command or folder changed
