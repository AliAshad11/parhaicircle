"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PLANS_DISPLAY, planName } from "./siteData";
import { useAuth } from "./AuthProvider";


async function openPaddleOverlay(transactionId, clientToken) {
  if (!transactionId || !clientToken) return false;
  for (let i = 0; i < 50 && !window.Paddle; i++) await new Promise(r => setTimeout(r, 200));
  if (!window.Paddle) return false;
  if (clientToken.startsWith("test_")) window.Paddle.Environment.set("sandbox");
  window.Paddle.Initialize({ token: clientToken });
  window.Paddle.Checkout.open({ transactionId });
  return true;
}

export default function PricingPlans() {
  const { user, loading } = useAuth();
  const [billing, setBilling] = useState(null);
  const [message, setMessage] = useState("");
  const [busyPlan, setBusyPlan] = useState("");

  useEffect(() => {
    if (!user) return;
    fetch("/api/billing/status").then((r) => r.json()).then(setBilling).catch(() => {});
  }, [user]);

  async function subscribe(planId) {
    setBusyPlan(planId); setMessage("");
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && await openPaddleOverlay(data.transactionId, data.clientToken)) { setMessage("Paddle checkout opened. Your plan unlocks automatically after payment is confirmed."); return; }
      if (res.ok && data.url) { window.location.href = data.url; return; }
      setMessage(data.error || "Checkout could not be started. Please try again or contact us.");
    } catch { setMessage("Network error. Please try again."); }
    finally { setBusyPlan(""); }
  }

  return (
    <div>
      {message && <div className="notice info" role="status">{message}</div>}
      {user && billing && (
        <p className="muted">You are signed in on the <strong>{planName(billing.plan)}</strong> plan
          {billing.subscriptionStatus ? ` (subscription: ${billing.subscriptionStatus})` : ""}.
          {billing.cancelAtPeriodEnd ? " Cancellation is scheduled at the end of the paid period." : ""}</p>
      )}
      <div className="grid cols3">
        {PLANS_DISPLAY.map((plan) => {
          const isCurrent = billing?.plan === plan.id;
          return (
            <article key={plan.id} className="card" style={plan.featured ? { borderColor: "var(--amber-bright)", borderWidth: 2 } : {}}>
              {plan.featured && <span className="badge amber">Most popular</span>}
              <h3 className="serif" style={{ fontSize: "1.5rem" }}>{plan.name}</h3>
              <p className="muted">{plan.tagline}</p>
              <p><strong style={{ fontSize: "2rem" }}>${plan.priceUSD}</strong> <span className="muted">USD / month</span></p>
              <ul>
                {plan.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              {plan.priceUSD === 0 ? (
                user
                  ? <span className="badge green">{isCurrent ? "Your current plan" : "Included"}</span>
                  : <Link href="/signup" className="btn ghost" style={{ width: "100%" }}>Start free</Link>
              ) : isCurrent ? (
                <span className="badge green">Your current plan</span>
              ) : user ? (
                <button type="button" className="btn amber" style={{ width: "100%" }}
                  disabled={busyPlan === plan.id} onClick={() => subscribe(plan.id)}>
                  {busyPlan === plan.id ? "Opening checkout…" : `Subscribe to ${plan.name}`}
                </button>
              ) : (
                <Link href="/signup" className="btn amber" style={{ width: "100%" }}>Sign up to subscribe</Link>
              )}
              {plan.priceUSD > 0 && <p className="muted" style={{ fontSize: ".88rem" }}>Renews automatically each month until cancelled. Checkout and receipts by Paddle.</p>}
            </article>
          );
        })}
      </div>
      {!loading && user && billing && !billing.configured && (
        <div className="notice info">Paid checkout is being set up. The Free plan is fully working today — <Link href="/contact">contact us</Link> if you want Pro or Circle Plus switched on for your account.</div>
      )}
    </div>
  );
}
