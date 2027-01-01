# Payments — Paddle Billing setup

ParhaiCircle sells two subscriptions — **Pro $4/month** and **Circle Plus $9/month** (USD) — through **Paddle Billing**, a merchant of record that supports sellers in Pakistan and handles checkout, receipts and taxes. The site never collects or stores card or bank details. A plan unlocks only after a signature-verified Paddle webhook; until Paddle is configured, checkout honestly returns `503 Checkout is being set up`.

## 1. Create the Paddle account (sandbox first)

1. Sign up at paddle.com and complete seller verification for payouts (wire transfer or Payoneer; monthly payout, $100 minimum).
2. Start in the **sandbox** environment to test end-to-end before going live.

## 2. Create products and prices

In Paddle → Catalog → Products, create:

- **ParhaiCircle Pro** — recurring price **$4 / month**
- **ParhaiCircle Circle Plus** — recurring price **$9 / month**

Copy each price ID (`pri_…`).

## 3. API key and webhook

1. Paddle → Developer Tools → Authentication: create an API key.
2. Paddle → Developer Tools → Notifications: add a webhook destination
   `https://parhaicircle.vercel.app/api/webhooks/paddle`
   subscribed to: `subscription.created`, `subscription.activated`, `subscription.updated`,
   `subscription.canceled`, `transaction.completed`, `transaction.payment_failed`,
   `adjustment.created`, `adjustment.updated`.
3. Copy the webhook secret key.

## 4. Environment variables (Vercel → Settings → Environment Variables)

```
PADDLE_API_KEY=            # from step 3
PADDLE_WEBHOOK_SECRET=     # from step 3
PADDLE_ENV=sandbox         # switch to "production" only after sandbox testing
PADDLE_PRICE_PRO=pri_…
PADDLE_PRICE_CIRCLE_PLUS=pri_…
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=   # optional, for Paddle.js
```

Also set `RESEND_API_KEY`, `EMAIL_FROM` and `OWNER_EMAIL=ashhad374@gmail.com` so payment receipts, failed-payment and cancellation emails actually send (otherwise they are logged as `skipped`).

## 5. Test in sandbox

1. Redeploy, sign in, open **Pricing**, subscribe to Pro with a Paddle sandbox test card.
2. Confirm: redirect back to `/pricing?checkout=success`, the webhook arrives (Paddle → Notifications shows 200), the account shows Pro in Settings, and receipt emails arrive (customer + owner).
3. Test cancellation from Settings and the customer portal; confirm the account returns to Free after `subscription.canceled`.
4. Test a failed payment and a full refund in sandbox; confirm `past_due` status and downgrade to Free.

## 6. Go live

Repeat products/prices/webhook in the production environment, set `PADDLE_ENV=production` with the production keys, redeploy, and make one real purchase + refund to verify.

## How it works in code

- `lib/paddle.js` — checkout/portal/cancel API calls, `verifyPaddleSignature` (HMAC-SHA256 over `ts:rawBody`, 5-minute replay window), and `handlePaddleEvent` (idempotent by `event_id`).
- `app/api/billing/*` — status/checkout/portal/cancel endpoints; honest `503` when unconfigured.
- `app/api/webhooks/paddle/route.js` — verifies the signature over the raw body, applies the event, then emails customer/owner.
- Renewals, failed payments (`past_due`), cancellations and full refunds all downgrade/upgrade the user's plan automatically.
