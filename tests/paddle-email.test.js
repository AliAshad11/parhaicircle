import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { verifyPaddleSignature, handlePaddleEvent, buildCheckoutRequest, paddleConfigured, priceIdForPlan, planForPriceId, PaddleError } from "../lib/paddle.js";
import { renderTemplate, sendEmail, sendTemplate, ownerEmail, siteUrl } from "../lib/email.js";
import { issueReset, applyReset, findReset, isResetUsable } from "../lib/reset.js";
import { hashPassword, verifyPassword } from "../lib/auth.js";

const env = { PADDLE_API_KEY: "key", PADDLE_PRICE_PRO: "pri_pro", PADDLE_PRICE_CIRCLE_PLUS: "pri_plus", PADDLE_ENV: "sandbox" };
function sign(body, secret, ts = Math.floor(Date.now() / 1000)) {
  const h1 = crypto.createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex");
  return `ts=${ts};h1=${h1}`;
}
test("paddle signature verifies, rejects tamper and stale timestamps", () => {
  const body = JSON.stringify({ event_type: "transaction.completed" });
  assert.ok(verifyPaddleSignature(body, sign(body, "secret"), "secret"));
  assert.ok(!verifyPaddleSignature(body + "x", sign(body, "secret"), "secret"));
  assert.ok(!verifyPaddleSignature(body, sign(body, "wrong"), "secret"));
  assert.ok(!verifyPaddleSignature(body, sign(body, "secret", Math.floor(Date.now() / 1000) - 3600), "secret"));
  assert.ok(!verifyPaddleSignature(body, null, "secret"));
  assert.ok(!verifyPaddleSignature(body, sign(body, "secret"), ""));
});
test("checkout request is honest 503 when unconfigured", () => {
  assert.throws(() => buildCheckoutRequest({ user: { id: "u1" }, plan: "pro" }, {}),
    (e) => e instanceof PaddleError && e.status === 503 && e.code === "not_configured");
  assert.throws(() => buildCheckoutRequest({ user: { id: "u1" }, plan: "free" }, env),
    (e) => e.status === 422);
});
test("checkout request carries user id and plan in custom_data", () => {
  const { url, init } = buildCheckoutRequest({ user: { id: "u1", email: "a@example.com" }, plan: "circle-plus" }, env);
  assert.ok(url.includes("sandbox-api.paddle.com"));
  const body = JSON.parse(init.body);
  assert.equal(body.items[0].price_id, "pri_plus");
  assert.deepEqual(body.custom_data, { userId: "u1", plan: "circle-plus" });
  assert.ok(paddleConfigured(env));
  assert.equal(priceIdForPlan("pro", env), "pri_pro");
  assert.equal(planForPriceId("pri_plus", env), "circle-plus");
});
function freshDb() {
  return { users: [{ id: "u1", name: "Ayesha", email: "a@example.com", plan: "free", subscriptionStatus: null }],
    notifications: [], paymentEvents: [], processedEvents: [] };
}
test("transaction.completed unlocks the plan and queues receipt emails", () => {
  const db = freshDb();
  const result = handlePaddleEvent(db, { event_id: "evt_1", event_type: "transaction.completed",
    data: { id: "txn_1", customer_id: "ctm_1", subscription_id: "sub_1", custom_data: { userId: "u1", plan: "pro" },
      details: { totals: { total: "400", currency_code: "USD" } } } }, env);
  assert.equal(db.users[0].plan, "pro");
  assert.equal(db.users[0].subscriptionStatus, "active");
  assert.deepEqual(result.actions, ["paymentReceipt", "paymentOwnerNotify"]);
  assert.equal(result.paymentEvent.amount, 4);
});
test("webhook events are idempotent by event_id", () => {
  const db = freshDb();
  const event = { event_id: "evt_dup", event_type: "transaction.completed",
    data: { customer_id: "ctm_1", custom_data: { userId: "u1", plan: "pro" } } };
  handlePaddleEvent(db, event, env);
  const second = handlePaddleEvent(db, event, env);
  assert.equal(second.duplicate, true);
  assert.equal(db.paymentEvents.length, 1);
});
test("subscription.canceled returns the user to Free with a cancellation email", () => {
  const db = freshDb();
  db.users[0].plan = "pro"; db.users[0].paddleSubscriptionId = "sub_1";
  const result = handlePaddleEvent(db, { event_id: "evt_2", event_type: "subscription.canceled",
    data: { id: "sub_1", status: "canceled" } }, env);
  assert.equal(db.users[0].plan, "free");
  assert.deepEqual(result.actions, ["subscriptionCanceled"]);
});
test("payment failure marks past_due; full refund cancels", () => {
  const db = freshDb();
  db.users[0].plan = "pro"; db.users[0].paddleCustomerId = "ctm_1";
  handlePaddleEvent(db, { event_id: "evt_3", event_type: "transaction.payment_failed",
    data: { customer_id: "ctm_1", custom_data: { userId: "u1", plan: "pro" } } }, env);
  assert.equal(db.users[0].subscriptionStatus, "past_due");
  handlePaddleEvent(db, { event_id: "evt_4", event_type: "adjustment.created",
    data: { action: "refund", type: "full", customer_id: "ctm_1", amount: "400" } }, env);
  assert.equal(db.users[0].plan, "free");
});
test("unknown webhook types are ignored safely", () => {
  const db = freshDb();
  const result = handlePaddleEvent(db, { event_id: "evt_5", event_type: "customer.created", data: {} }, env);
  assert.equal(result.ignored, true);
  assert.equal(db.users[0].plan, "free");
});
test("email templates render branded html and text", () => {
  for (const kind of ["welcome", "passwordReset", "contactOwner", "contactAck", "paymentReceipt", "paymentOwnerNotify", "paymentFailed", "subscriptionCanceled"]) {
    const t = renderTemplate(kind, { name: "Ayesha", subject: "Hello", message: "A message", resetUrl: "https://example.com/reset", planName: "Pro", amount: 4 });
    assert.ok(t.subject.length > 3, kind);
    assert.ok(t.html.includes("Parhai"), kind);
    assert.ok(t.text.includes("ParhaiCircle"), kind);
  }
  assert.throws(() => renderTemplate("nope"));
});
test("email is logged as skipped (never claimed sent) without Resend key", async () => {
  const db = { emailLog: [] };
  const result = await sendTemplate(db, "welcome", "a@example.com", { name: "Ayesha" }, {});
  assert.equal(result.status, "skipped");
  assert.equal(db.emailLog[0].status, "skipped");
  assert.equal(db.emailLog[0].kind, "welcome");
});
test("email sends via Resend when configured (mocked fetch)", async () => {
  const db = { emailLog: [] };
  let seen = null;
  const fakeFetch = async (url, init) => { seen = { url, init }; return { ok: true, json: async () => ({ id: "email_123" }) }; };
  const result = await sendEmail(db, { to: "a@example.com", subject: "Hi", html: "<p>Hi</p>", text: "Hi", kind: "welcome" },
    { RESEND_API_KEY: "re_test", EMAIL_FROM: "ParhaiCircle <hi@example.com>" }, fakeFetch);
  assert.equal(result.status, "sent");
  assert.equal(db.emailLog[0].providerId, "email_123");
  assert.ok(seen.url.includes("api.resend.com"));
});
test("email failure is logged, not thrown", async () => {
  const db = { emailLog: [] };
  const result = await sendEmail(db, { to: "a@example.com", subject: "Hi", html: "", text: "" },
    { RESEND_API_KEY: "re_test" }, async () => ({ ok: false, status: 500, json: async () => ({}) }));
  assert.equal(result.status, "failed");
});
test("owner email and site url defaults are correct", () => {
  assert.equal(ownerEmail({}), "ashhad374@gmail.com");
  assert.equal(siteUrl({}), "https://parhaicircle.vercel.app");
});
test("password reset tokens are hashed, single-use and expire", () => {
  const db = { users: [{ id: "u1", passwordHash: hashPassword("oldpassword") }], passwordResets: [] };
  const token = issueReset(db, "u1");
  assert.ok(!JSON.stringify(db.passwordResets).includes(token)); // raw token never stored
  assert.ok(isResetUsable(findReset(db, token)));
  const applied = applyReset(db, token, "newpassword123");
  assert.ok(applied.user);
  assert.ok(verifyPassword("newpassword123", db.users[0].passwordHash));
  assert.ok(applyReset(db, token, "anotherpassword").error); // reuse rejected
  const token2 = issueReset(db, "u1", Date.now() - 2 * 60 * 60 * 1000);
  assert.ok(applyReset(db, token2, "anotherpassword").error); // expired rejected
  assert.ok(applyReset(db, token2, "short").error);
});
