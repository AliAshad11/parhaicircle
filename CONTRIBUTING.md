# Contributing to ParhaiCircle

Thanks for helping students study together. This guide gets you from clone to pull request.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000 — demo login ayesha@parhaicircle.demo / Demo1234!
npm test           # node --test suites; please keep them green
npm run build      # production build must pass
```

No API keys are needed for local development: the database falls back to a seeded local JSON file, checkout reports itself as “being set up”, and emails are logged as skipped.

## Ground rules

- **Honesty in the product:** never fake AI, testimonials, statistics, checkout or email delivery. If something is unconfigured, say so in the UI.
- **No secrets in git:** `.env*` (except `.env.example`), card/bank details and API keys must never be committed.
- **Validation and permissions on the server:** every API route validates input and checks circle membership/roles server-side; the UI is never the only guard.
- **Accessibility:** 44px tap targets, visible focus, AA contrast, `prefers-reduced-motion` respected, works from 320px to 1920px.
- **Tests for logic:** changes to `lib/smart.js`, billing or email need matching tests in `tests/`.

## Good first contributions

- Add a study guide post under `app/blog/` (original writing, one clear keyword focus)
- Improve empty states or loading copy in `components/Dashboard.js`
- Add a topic-preset library to the study-plan generator (e.g. common board-exam subjects)
- Add CSV export columns or a printable plan view
- Translate UI strings (Urdu first) behind a small dictionary
- Add keyboard shortcuts for RSVP and check-in actions
- Write tests for an uncovered edge case in the plan generator (very short/long horizons)

## Pull requests

1. Fork, branch from `main`, keep the change focused.
2. Run `npm test` and `npm run build`.
3. Describe what changed, why, and how you tested it (screenshots for UI changes, desktop + mobile widths).
4. Link the issue you are fixing, if any.

## Reporting bugs

Use the bug-report issue template: steps to reproduce, expected vs actual, browser/device, and whether it happens with the demo account.
