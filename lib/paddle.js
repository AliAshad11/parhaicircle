import crypto from "node:crypto";
import { notify } from "./db.js";
import { PAID_PLAN_IDS, planById } from "./plans.js";
import { siteUrl } from "./email.js";

// Paddle Billing integration (hosted checkout, merchant of record).
// Env: PADDLE_API_KEY, PADDLE_WEBHOOK_SECRET, PADDLE_ENV (sandbox|production,
// default sandbox), PADDLE_PRICE_PRO, PADDLE_PRICE_CIRCLE_PLUS,
// NEXT_PUBLIC_PADDLE_CLIENT_TOKEN (frontend Paddle.js; not needed server-side).
// The site never collects or stores card or bank details. A plan unlocks
// only after a signature-verified webhook.

export class PaddleError extends Error {
  constructor(message, { code = "paddle_error", status = 502 } = {}) {
    super(message);
    this.name = "PaddleError";
    this.code = code;
    this.status = status;
  }
}

export function paddleEnv(env = process.env) {
  return env.PADDLE_ENV === "production" ? "production" : "sandbox";
}
export function paddleApiBase(env = process.env) {
  return paddleEnv(env) === "production" ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";
}
export function priceIdForPlan(plan, env = process.env) {
  if (plan === "pro") return env.PADDLE_PRICE_PRO || null;
  if (plan === "circle-plus") return env.PADDLE_PRICE_CIRCLE_PLUS || null;
  return null;
}
export function planForPriceId(priceId, env = process.env) {
  if (!priceId) return null;
  if (priceId === env.PADDLE_PRICE_PRO) return "pro";
  if (priceId === env.PADDLE_PRICE_CIRCLE_PLUS) return "circle-plus";
  return null;
}
export function paddleConfigured(env = process.env) {
  return Boolean(env.PADDLE_API_KEY && env.PADDLE_PRICE_PRO && env.PADDLE_PRICE_CIRCLE_PLUS);
}
export function paddleWebhookConfigured(env = process.env) {
  return Boolean(env.PADDLE_WEBHOOK_SECRET);
}

export function buildCheckoutRequest({ user, plan } = {}, env = process.env) {
  if (!PAID_PLAN_IDS.includes(plan)) throw new PaddleError("Choose a paid plan to subscribe.", { code: "invalid_plan", status: 422 });
  if (!paddleConfigured(env)) throw new PaddleError("Checkout is being set up — contact us to subscribe.", { code: "not_configured", status: 503 });
  const body = {
    items: [{ price_id: priceIdForPlan(plan, env), quantity: 1 }],
    custom_data: { userId: user?.id || null, plan },
    checkout: { settings: { success_url: `${siteUrl(env)}/pricing?checkout=success` } },
  };
  if (user?.email) body.customer = { email: user.email };
  if (user?.paddleCustomerId) body.customer_id = user.paddleCustomerId;
  return {
    url: `${paddleApiBase(env)}/transactions`,
    init: {
      method: "POST",
      headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  };
}

async function paddleFetch(url, init, fetchFn) {
  let res;
  try { res = await fetchFn(url, init); }
  catch (e) { throw new PaddleError(`Could not reach Paddle: ${e.message}`, { code: "network" }); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data?.error?.detail || data?.error?.code || `HTTP ${res.status}`;
    throw new PaddleError(`Paddle request failed: ${detail}`, { code: "paddle_api", status: 502 });
  }
  return data;
}

export async function createCheckout({ user, plan } = {}, env = process.env, fetchFn = fetch) {
  const { url, init } = buildCheckoutRequest({ user, plan }, env);
  const data = await paddleFetch(url, init, fetchFn);
  const checkoutUrl = data?.data?.checkout?.url;
  if (!checkoutUrl) throw new PaddleError("Paddle did not return a checkout URL.", { code: "no_checkout_url" });
  return { url: checkoutUrl, transactionId: data.data.id || null };
}

export async function createPortalSession({ customerId, subscriptionId } = {}, env = process.env, fetchFn = fetch) {
  if (!paddleConfigured(env) || !customerId) {
    throw new PaddleError("Subscription management is being set up — contact us to manage your subscription.", { code: "not_configured", status: 503 });
  }
  const data = await paddleFetch(
    `${paddleApiBase(env)}/customers/${encodeURIComponent(customerId)}/portal-sessions`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(subscriptionId ? { subscription_ids: [subscriptionId] } : {}),
    },
    fetchFn,
  );
  const url = data?.data?.urls?.general?.overview || data?.data?.url || null;
  if (!url) throw new PaddleError("Paddle did not return a portal URL.", { code: "no_portal_url" });
  return { url };
}

// Schedule cancellation at the end of the current billing period.
export async function cancelSubscription({ subscriptionId } = {}, env = process.env, fetchFn = fetch) {
  if (!paddleConfigured(env) || !subscriptionId) {
    throw new PaddleError("Subscription cancellation is being set up — contact us to cancel.", { code: "not_configured", status: 503 });
  }
  const data = await paddleFetch(
    `${paddleApiBase(env)}/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ effective_from: "next_billing_period" }),
    },
    fetchFn,
  );
  return { status: data?.data?.status || "canceled", scheduledChange: data?.data?.scheduled_change || null };
}

// Paddle-Signature header: "ts=<unix>;h1=<hex hmac-sha256 of `${ts}:${rawBody}`>"
export function verifyPaddleSignature(rawBody, signatureHeader, secret, now = Date.now()) {
  if (!secret || !signatureHeader) return false;
  const parts = {};
  for (const piece of String(signatureHeader).split(";")) {
    const i = piece.indexOf("=");
    if (i > 0) parts[piece.slice(0, i).trim()] = piece.slice(i + 1).trim();
  }
  const ts = Number(parts.ts);
  if (!Number.isFinite(ts) || !parts.h1) return false;
  if (Math.abs(now / 1000 - ts) > 5 * 60) return false; // stale / replayed
  const expected = crypto.createHmac("sha256", secret).update(`${parts.ts}:${rawBody}`).digest("hex");
  const a = Buffer.from(parts.h1, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function resolvePlan(data, env) {
  const fromCustom = data?.custom_data?.plan;
  if (PAID_PLAN_IDS.includes(fromCustom)) return fromCustom;
  for (const item of data?.items || []) {
    const plan = planForPriceId(item?.price?.id || item?.price_id, env);
    if (plan) return plan;
  }
  return null;
}
function findUser(db, data) {
  const userId = data?.custom_data?.userId;
  if (userId) {
    const u = db.users.find((x) => x.id === userId);
    if (u) return u;
  }
  const subId = data?.subscription_id || (String(data?.id || "").startsWith("sub_") ? data.id : null);
  if (subId) {
    const u = db.users.find((x) => x.paddleSubscriptionId === subId);
    if (u) return u;
  }
  if (data?.customer_id) return db.users.find((x) => x.paddleCustomerId === data.customer_id) || null;
  return null;
}
// Paddle totals are strings in minor units ("400" = $4.00).
function amountMajor(data) {
  const raw = data?.details?.totals?.total ?? data?.totals?.total ?? data?.amount ?? null;
  if (raw == null) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n / 100 : null;
}
function recordPaymentEvent(db, event, data, user, status) {
  const entry = {
    id: `payevt_${crypto.randomBytes(8).toString("hex")}`,
    eventId: event.event_id || event.id || null,
    type: event.event_type || event.type,
    userId: user?.id || data?.custom_data?.userId || null,
    amount: amountMajor(data),
    currency: data?.currency_code || data?.details?.totals?.currency_code || "USD",
    status,
    transactionId: data?.transaction_id || (String(data?.id || "").startsWith("txn_") ? data.id : null),
    paddleSubscriptionId: data?.subscription_id || user?.paddleSubscriptionId || null,
    paddleCustomerId: data?.customer_id || user?.paddleCustomerId || null,
    createdAt: new Date().toISOString(),
  };
  db.paymentEvents.unshift(entry);
  db.paymentEvents = db.paymentEvents.slice(0, 500);
  return entry;
}

// Webhook mutation on the db object. Returns { user, actions, paymentEvent,
// duplicate?, ignored? } so the route can email after persistence.
// Idempotent by event_id via db.processedEvents. No card data is stored.
export function handlePaddleEvent(db, event = {}, env = process.env) {
  db.paymentEvents ||= []; db.processedEvents ||= []; db.notifications ||= [];
  const eventId = event.event_id || event.id || null;
  const type = event.event_type || event.type || "";
  const data = event.data || {};
  const seen = db.processedEvents.some((e) => (typeof e === "string" ? e : e.id) === eventId);
  if (eventId && seen) return { user: null, actions: [], duplicate: true, ignored: true };
  if (eventId) {
    db.processedEvents.unshift({ id: eventId, type, processedAt: new Date().toISOString() });
    db.processedEvents = db.processedEvents.slice(0, 1000);
  }
  const user = findUser(db, data);
  const actions = [];
  let paymentEvent = null;
  const now = new Date().toISOString();
  const plan = resolvePlan(data, env);

  const applyIds = () => {
    if (!user) return;
    if (data.customer_id) user.paddleCustomerId = data.customer_id;
    const subId = data.subscription_id || (String(data.id || "").startsWith("sub_") ? data.id : null);
    if (subId) user.paddleSubscriptionId = subId;
  };
  const cancelUser = () => {
    if (!user) return;
    user.plan = "free";
    user.subscriptionStatus = "canceled";
    user.cancelAtPeriodEnd = false;
    user.planUpdatedAt = now;
    notify(db, user.id, "billing", "Subscription canceled", "Your account is back on the Free plan.");
    actions.push("subscriptionCanceled");
  };

  switch (type) {
    case "subscription.created":
    case "subscription.activated":
    case "subscription.updated": {
      if (!user) break;
      applyIds();
      const status = data.status || "active";
      if (status === "canceled") { cancelUser(); break; }
      if (plan) user.plan = plan;
      user.subscriptionStatus = ["active", "trialing", "past_due", "paused"].includes(status) ? status : "active";
      user.cancelAtPeriodEnd = data.scheduled_change?.action === "cancel";
      user.planUpdatedAt = now;
      break;
    }
    case "subscription.canceled": {
      if (!user) break;
      applyIds();
      cancelUser();
      break;
    }
    case "transaction.completed": {
      if (user) {
        applyIds();
        if (plan) user.plan = plan;
        user.subscriptionStatus = "active";
        user.cancelAtPeriodEnd = false;
        user.planUpdatedAt = now;
        notify(db, user.id, "billing", "Payment received — plan active",
          `Your account is on the ${planById(user.plan)?.name || user.plan} plan.`);
        actions.push("paymentReceipt", "paymentOwnerNotify");
      }
      paymentEvent = recordPaymentEvent(db, event, data, user, "completed");
      break;
    }
    case "transaction.payment_failed": {
      if (user) {
        applyIds();
        user.subscriptionStatus = "past_due";
        user.planUpdatedAt = now;
        notify(db, user.id, "billing", "Payment failed", "We could not collect your subscription payment. Please update your payment method.");
        actions.push("paymentFailed");
      }
      paymentEvent = recordPaymentEvent(db, event, data, user, "failed");
      break;
    }
    case "adjustment.created":
    case "adjustment.updated": {
      const isRefund = data.action === "refund";
      paymentEvent = recordPaymentEvent(db, event, data, user, isRefund ? "refunded" : (data.status || "adjustment"));
      if (user && isRefund) {
        const amount = amountMajor(data);
        const planPrice = planById(user.plan)?.priceUSD || 0;
        const full = data.type === "full" || (amount != null && planPrice > 0 && amount >= planPrice);
        if (full) cancelUser();
      }
      break;
    }
    default:
      return { user, actions, paymentEvent, ignored: true };
  }
  return { user, actions, paymentEvent, ignored: !user && !paymentEvent };
}
