import crypto from "node:crypto";

// Transactional email via Resend (https://api.resend.com/emails).
// Env: RESEND_API_KEY, EMAIL_FROM, OWNER_EMAIL.
// sendEmail appends to db.emailLog and never throws: with no RESEND_API_KEY
// the status is "skipped" (still logged) — we never claim an email was sent
// when it was not. Callers send outside mutate() via sendTemplateEmails()
// in lib/api.js so a db retry can never double-send.

export const PURPOSE =
  "ParhaiCircle helps students form small study circles, schedule group study sessions, set shared revision goals, track attendance and streaks, and generate a smart day-by-day study plan before an exam.";

export function ownerEmail(env = process.env) {
  return env.OWNER_EMAIL || "ashhad374@gmail.com";
}
export function emailConfigured(env = process.env) {
  return Boolean(env.RESEND_API_KEY);
}
export function siteUrl(env = process.env) {
  return String(env.NEXT_PUBLIC_SITE_URL || "https://parhaicircle.vercel.app").replace(/\/+$/, "");
}

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function layout(title, bodyHtml, bodyText) {
  const html = `<!doctype html><html><body style="margin:0;background:#eef0ff;font-family:Arial,Helvetica,sans-serif;color:#23215e">
<div style="max-width:560px;margin:24px auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #d9dcff">
<div style="background:#23215e;padding:20px 28px"><span style="color:#ffffff;font-size:24px;font-weight:800;font-family:Georgia,serif">Parhai<span style="color:#f5a623">Circle</span></span></div>
<div style="padding:28px"><h1 style="font-size:20px;margin:0 0 14px;font-family:Georgia,serif">${esc(title)}</h1>${bodyHtml}</div>
<div style="padding:18px 28px;background:#eef0ff;border-top:3px solid #f5a623;font-size:12px;color:#3d3a7a">
<p style="margin:0 0 8px">${esc(PURPOSE)}</p>
<p style="margin:0">ParhaiCircle · <a href="${siteUrl()}" style="color:#23215e">${siteUrl()}</a></p>
</div></div></body></html>`;
  const text = `${title}\n\n${bodyText}\n\n—\n${PURPOSE}\nParhaiCircle · ${siteUrl()}`;
  return { html, text };
}
const p = (t) => `<p style="line-height:1.6;margin:0 0 12px">${t}</p>`;
const button = (href, label) =>
  `<p style="margin:18px 0"><a href="${esc(href)}" style="background:#f5a623;color:#3a2403;font-weight:700;padding:12px 22px;border-radius:8px;text-decoration:none">${esc(label)}</a></p>`;
const money = (d) => d.amountDisplay || (d.amount != null ? `${d.currency || "USD"} ${d.amount}` : "");

export function renderTemplate(kind, data = {}) {
  const name = data.name || "there";
  switch (kind) {
    case "welcome": {
      const subject = "Welcome to ParhaiCircle";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, welcome to ParhaiCircle.`) +
        p("Create your first study circle, share the invite code with your friends, schedule a session, and generate a day-by-day plan for your exam.") +
        button(`${siteUrl()}/dashboard`, "Open your dashboard"),
        `Hi ${name}, welcome to ParhaiCircle.\nCreate your first study circle, share the invite code with your friends, schedule a session, and generate a day-by-day plan for your exam.\nOpen your dashboard: ${siteUrl()}/dashboard`) };
    }
    case "passwordReset": {
      const subject = "Reset your ParhaiCircle password";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, we received a request to reset your ParhaiCircle password.`) +
        button(data.resetUrl || "#", "Reset password") +
        p("This link expires in 1 hour and can be used once. If you did not ask for this, ignore this email — your password stays the same."),
        `Hi ${name}, we received a request to reset your ParhaiCircle password.\nReset it here (expires in 1 hour, single use): ${data.resetUrl || ""}\nIf you did not ask for this, ignore this email — your password stays the same.`) };
    }
    case "contactOwner": {
      const subject = `ParhaiCircle contact: ${data.subject || "New message"}`;
      const lines = [`From: ${data.name || ""} <${data.email || ""}>`, `Subject: ${data.subject || ""}`, "", data.message || ""];
      return { subject, ...layout("New contact message",
        p(`<strong>From:</strong> ${esc(data.name)} &lt;${esc(data.email)}&gt;`) +
        p(`<strong>Subject:</strong> ${esc(data.subject)}`) + p(esc(data.message)),
        lines.join("\n")) };
    }
    case "contactAck": {
      const subject = "We received your message — ParhaiCircle";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, thanks for contacting ParhaiCircle${data.subject ? ` about “${esc(data.subject)}”` : ""}. We have received your message and will reply by email.`),
        `Hi ${name}, thanks for contacting ParhaiCircle${data.subject ? ` about "${data.subject}"` : ""}. We have received your message and will reply by email.`) };
    }
    case "paymentReceipt": {
      const subject = "Your ParhaiCircle subscription is active";
      const amt = money(data);
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, thanks for subscribing — your account is now on the <strong>${esc(data.planName || data.plan || "")}</strong> plan${amt ? ` (${esc(amt)})` : ""}.`) +
        p("Paddle, our payment provider, also emails you the formal invoice/receipt. You can manage or cancel your subscription from Settings."),
        `Hi ${name}, thanks for subscribing — your account is now on the ${data.planName || data.plan || ""} plan${amt ? ` (${amt})` : ""}.\nPaddle, our payment provider, also emails you the formal invoice/receipt. You can manage or cancel your subscription from Settings.`) };
    }
    case "paymentOwnerNotify": {
      const subject = `ParhaiCircle payment received (${data.planName || data.plan || ""})`;
      const amt = money(data);
      return { subject, ...layout("Payment received",
        p(`A student subscribed to <strong>${esc(data.planName || data.plan || "")}</strong>${amt ? ` — ${esc(amt)}` : ""}.`) +
        (data.customerEmail ? p(`Customer email: ${esc(data.customerEmail)}`) : ""),
        `A student subscribed to ${data.planName || data.plan || ""}${amt ? ` — ${amt}` : ""}.${data.customerEmail ? `\nCustomer email: ${data.customerEmail}` : ""}`) };
    }
    case "paymentFailed": {
      const subject = "ParhaiCircle payment failed — please update your payment method";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, the latest payment for your ParhaiCircle${data.planName ? ` ${esc(data.planName)}` : ""} plan could not be collected.`) +
        p("Please update your payment method from Settings (Manage subscription) so your plan stays active."),
        `Hi ${name}, the latest payment for your ParhaiCircle${data.planName ? ` ${data.planName}` : ""} plan could not be collected.\nPlease update your payment method from Settings (Manage subscription) so your plan stays active.`) };
    }
    case "subscriptionCanceled": {
      const subject = "Your ParhaiCircle subscription was canceled";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, your ParhaiCircle subscription has been canceled and your account is back on the Free plan.`) +
        p("Your circles, sessions, goals and study plans are still there. You can resubscribe any time from the pricing page."),
        `Hi ${name}, your ParhaiCircle subscription has been canceled and your account is back on the Free plan.\nYour circles, sessions, goals and study plans are still there. You can resubscribe any time from the pricing page.`) };
    }
    default:
      throw new Error(`Unknown email template: ${kind}`);
  }
}

export async function sendEmail(db, { to, subject, html, text, kind } = {}, env = process.env, fetchFn = fetch) {
  const entry = {
    id: `email_${crypto.randomBytes(8).toString("hex")}`,
    kind: kind || null, to: to || null, subject: subject || null,
    status: "skipped", createdAt: new Date().toISOString(),
  };
  const log = () => {
    if (db) {
      db.emailLog ||= [];
      db.emailLog.unshift(entry);
      db.emailLog = db.emailLog.slice(0, 500);
    }
  };
  if (!env.RESEND_API_KEY || !to) { log(); return { status: entry.status, id: entry.id }; }
  try {
    const res = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.EMAIL_FROM || "ParhaiCircle <onboarding@resend.dev>", to: [to], subject, html, text }),
    });
    if (!res.ok) throw new Error(`Resend responded ${res.status}`);
    const data = await res.json().catch(() => ({}));
    entry.status = "sent";
    if (data.id) entry.providerId = data.id;
  } catch (e) {
    entry.status = "failed";
    entry.error = String(e.message || e).slice(0, 200);
  }
  log();
  return { status: entry.status, id: entry.id };
}

export async function sendTemplate(db, kind, to, data = {}, env = process.env, fetchFn = fetch) {
  const { subject, html, text } = renderTemplate(kind, data);
  return sendEmail(db, { to, subject, html, text, kind }, env, fetchFn);
}
