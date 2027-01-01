# ParhaiCircle API

All endpoints return JSON. Errors use `{ "error": "message", "errors": { field: "message" } }` with a suitable HTTP status. Authentication is an HTTP-only signed session cookie (`pc_session`) set by signup/login. Circle-scoped endpoints require membership; role checks (organiser/mentor) are enforced server-side.

## Auth

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/signup` | `{ name, email, password }` → creates account (Free plan), sets session cookie, sends welcome email |
| POST | `/api/auth/login` | `{ email, password }` → sets session cookie. Rate-limited after repeated failures |
| POST | `/api/auth/logout` | Clears the session cookie |
| GET | `/api/auth/me` | `{ user, isPlatformAdmin }` or `{ user: null }` |
| POST | `/api/auth/forgot` | `{ email }` → always the same response; emails a 1-hour single-use reset link if the account exists |
| POST | `/api/auth/reset` | `{ token, password }` → sets a new password; token is hashed at rest and single-use |

## Dashboard

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/dashboard` | Signed-in user's circles, upcoming sessions, goals with progress, saved plans, attendance streak, at-risk topics, notifications |

## Circles

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/circles` | Circles the user belongs to (members resolved with names/roles) |
| POST | `/api/circles` | `{ name, subject, description? }` → creates a circle with a generated invite code. Free plan: 1 organised circle |
| POST | `/api/circles/join` | `{ inviteCode }` → joins as member. Member cap depends on the organiser's plan (Free 8 / Pro 50 / Circle Plus 200) |
| GET | `/api/circles/:id` | Circle detail: members, sessions, goals with progress, plans, member attendance stats, at-risk topics. Members only |
| PATCH | `/api/circles/:id` | Organiser only: update name/subject/description |
| DELETE | `/api/circles/:id` | Organiser only: deletes circle, sessions, goals and plans (demo circle protected) |
| POST | `/api/circles/:id/leave` | Member leaves (organisers must delete instead) |
| PATCH | `/api/circles/:id/members/:userId` | Organiser only: `{ role: "member" \| "mentor" }` (mentor requires Circle Plus) |
| DELETE | `/api/circles/:id/members/:userId` | Organiser only: remove a member |

## Sessions

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/circles/:id/sessions` | `{ title, topic?, startsAt, durationMins, location?, onlineLink? }` (location or link required). Members are notified |
| PATCH | `/api/sessions/:id` | `{ action: "rsvp", value: "yes" \| "no" }` · `{ action: "attendance", userId, present }` (organiser/mentor) · `{ action: "edit", ...fields }` (creator/organiser) |
| DELETE | `/api/sessions/:id` | Creator or organiser |

## Goals

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/circles/:id/goals` | `{ title, topic?, target, unit?, dueDate? }` |
| PATCH | `/api/goals/:id` | `{ action: "checkin", amount, note? }` · `{ action: "edit", ...fields }` (creator/organiser). Responses include `progress { done, target, percent, complete }` |
| DELETE | `/api/goals/:id` | Creator or organiser |

## Study plans

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/plans/generate` | `{ title?, examDate, startDate?, hoursPerDay, restDay (0–6 or null), circleId?, topics: [{ name, subject?, difficulty 1–5, confidence 1–5 }] }` → generates and saves the plan. Free plan: up to 6 topics |
| GET | `/api/plans` | The user's saved plans |
| GET | `/api/plans/:id/export?format=csv\|json` | Circle Plus only: download the plan |

Plan result shape: `{ examDate, startDate, hoursPerDay, restDay, totalStudyMinutes, allocations: [{ name, subject, weight, minutes }], days: [{ date, weekday, type: study\|rest\|mock\|buffer\|exam, minutes, blocks: [{ topic, subject, minutes, pass }] }], warnings, method }`.

## Contact, settings, admin

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/messages` | Public contact form `{ name, email, subject, message, website }` — `website` is a honeypot; rate-limited. Emails owner + acknowledgement |
| PATCH | `/api/settings` | `{ name }` or `{ currentPassword, newPassword }` |
| GET | `/api/admin/overview` | Platform admin only (`PLATFORM_ADMIN_EMAIL`): stats, users, circles, messages, payment events, email log |

## Billing (Paddle)

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/billing/status` | `{ configured, plan, subscriptionStatus, cancelAtPeriodEnd, hasPaddleSubscription, hasPaddleCustomer, plans }` |
| POST | `/api/billing/checkout` | `{ plan: "pro" \| "circle-plus" }` → `{ url }` for Paddle hosted checkout, or honest `503` when unconfigured |
| POST | `/api/billing/portal` | Paddle customer-portal URL (manage payment method/cancel), or `503` when unavailable |
| POST | `/api/billing/cancel` | Schedules cancellation at period end via Paddle, or `503` when unavailable |
| POST | `/api/webhooks/paddle` | Paddle webhook. Signature-verified (`PADDLE_WEBHOOK_SECRET`), idempotent by `event_id`; unlocks/cancels plans and sends receipt/failed/cancellation emails |

See [PAYMENTS.md](PAYMENTS.md) for Paddle setup.
