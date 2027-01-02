# ParhaiCircle

**Study together. Revise with a plan.**

ParhaiCircle helps students form small study circles, schedule group study sessions, set shared revision goals, track attendance and streaks, and generate a smart day-by-day study plan before an exam.

- **Live site:** https://parhaicircle.vercel.app
- **Demo login:** `ayesha@parhaicircle.demo` / `Demo1234!` (seeded Biology Revision Circle, invite code `STUDY7` — please do not enter real personal data in the demo)
- **Built by:** [Ali Ashhad](https://github.com/AliAshad11) — full-stack and AI engineer

![ParhaiCircle interface preview](docs/preview.svg)

*The image above is an honest interface preview illustration, not a screenshot. Visit the live site to see the real product.*

## Who it is for

School, college and university students who already study with friends — but whose sessions keep falling apart in a group chat. Also tutor-led and mentor-led revision groups.

## Features

- **Study circles** with 6-character invite codes and organiser / mentor / member roles
- **Group study session planner** — date, time, topic, location or online link, RSVP yes/no, attendance marking
- **Shared revision goals** with check-ins and one shared progress bar (e.g. “200 genetics questions”)
- **Smart study-plan generator** — enter exam date, daily hours, rest day and topics rated by difficulty (1–5) and confidence (1–5); minutes are weighted by `difficulty × (6 − confidence)`, revision passes are spread across the days, mock-test days are inserted weekly, and the day before the exam is a light buffer day. Transparent scheduling logic, honestly labelled — no fake AI.
- **At-risk topic detection** from goal check-in pace and session attendance, with plain-language reasons
- **Attendance rates and streaks** per member
- **Plans:** Free $0 (1 circle, up to 8 members, basic plan generator) · Pro $4/month (unlimited circles, advanced plans, analytics) · Circle Plus $9/month (mentor role, plan exports)
- **Payments** via Paddle hosted checkout (merchant of record) with signature-verified webhooks; the site never collects or stores card or bank details
- **Email** via Resend: welcome, password reset, contact acknowledgement + owner notification, payment receipt, failed payment, cancellation
- Full marketing site: features, how-it-works with a worked example, pricing, FAQ (with FAQPage structured data), about, contact, privacy, terms, refund policy, and original study guides
- SEO: unique titles/descriptions, Open Graph, `sitemap.xml`, `robots.txt`, canonical URLs, SoftwareApplication JSON-LD

## Tech stack

- **Next.js 16** (App Router) + **React 19**, plain JavaScript
- **Database:** private Vercel Blob JSON document in production; local JSON file (`data/db.json`) for development — see `lib/db.js`
- **Auth:** scrypt-hashed passwords, HMAC-signed HTTP-only session cookies, hashed single-use password-reset tokens, login/contact rate limiting
- **Payments:** Paddle Billing (sandbox first) — see [docs/PAYMENTS.md](docs/PAYMENTS.md)
- **Email:** Resend — when unconfigured, emails are logged as `skipped`, never claimed as sent
- **Tests:** Node's built-in test runner (`node --test`)

## Architecture

```
app/            Pages (marketing, blog, auth, dashboard, admin, settings) + API routes
components/     Header, footer, logo, auth/contact forms, pricing, dashboard, admin, settings
lib/
  smart.js      Study-plan generator, at-risk detection, goal progress, streaks, invite codes
  db.js         Repository layer: Vercel Blob (private) or local JSON, seeded demo data
  auth.js       Password hashing + signed sessions
  paddle.js     Paddle checkout/portal/cancel, webhook signature + event handling
  email.js      Resend templates + send/log
  validate.js   Input validation for every form/API
  plans.js      Single source of truth for plans and limits
  rateLimit.js  Login and public-endpoint rate limits
tests/          node --test suites (smart logic, auth/validation, Paddle/email/reset)
docs/           API.md, PAYMENTS.md, ROADMAP.md, preview.svg
```

API reference: [docs/API.md](docs/API.md). Roadmap: [docs/ROADMAP.md](docs/ROADMAP.md).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in what you have; everything degrades honestly without keys
npm run dev                  # http://localhost:3000
npm test                     # run the test suites
npm run build                # production build
```

Without any environment variables the app still runs: a local JSON database is seeded with the demo circle, checkout returns an honest “being set up” message, and emails are logged as skipped.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `SESSION_SECRET` | Signs session cookies (long random string; required in production) |
| `PLATFORM_ADMIN_EMAIL` | Email of the platform admin who can open `/admin` |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (default `https://parhaicircle.vercel.app`) |
| `BLOB_READ_WRITE_TOKEN` | Private Vercel Blob store token for the production database |
| `RESEND_API_KEY` | Resend API key for transactional email |
| `EMAIL_FROM` | From address for outgoing email |
| `OWNER_EMAIL` | Owner inbox for contact/payment notifications |
| `PADDLE_API_KEY` | Paddle Billing API key (sandbox first) |
| `PADDLE_WEBHOOK_SECRET` | Verifies Paddle webhook signatures |
| `PADDLE_ENV` | `sandbox` (default) or `production` |
| `PADDLE_PRICE_PRO` | Paddle price ID for Pro ($4/month) |
| `PADDLE_PRICE_CIRCLE_PLUS` | Paddle price ID for Circle Plus ($9/month) |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Optional Paddle.js client token |

Never commit real secrets. `.env*` files are git-ignored except `.env.example`.

## Deployment

Deploy on Vercel (Git-linked): create a **private** Blob store and set the environment variables above, set `SESSION_SECRET`, then configure Paddle (sandbox first) and Resend as described in [docs/PAYMENTS.md](docs/PAYMENTS.md). Add the site to Google Search Console and submit `https://parhaicircle.vercel.app/sitemap.xml`.

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup, good-first-contribution ideas and our pull-request checklist. Please use the issue templates for bugs and feature requests.

## Licence

[MIT](LICENSE) © Ali Ashhad

## ⭐ Star & contribute

If this project helped you, please **star the repo** — it helps other people discover it. Want to improve it? Pick a [`good first issue`](https://github.com/AliAshad11/parhaicircle/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22), read [CONTRIBUTING.md](CONTRIBUTING.md), and open a pull request. Every genuine contribution is reviewed and credited.
