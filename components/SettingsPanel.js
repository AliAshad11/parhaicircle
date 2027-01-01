"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { planName } from "./siteData";

export default function SettingsPanel() {
  const { user, loading, refresh } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [billing, setBilling] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) setName(user.name); }, [user]);
  useEffect(() => {
    if (!user) return;
    fetch("/api/billing/status").then((r) => r.json()).then(setBilling).catch(() => {});
  }, [user]);

  if (loading) return <p className="muted">Loading your settings…</p>;
  if (!user) return <div className="notice info">Please <Link href="/login">log in</Link> to see your settings.</div>;

  async function patch(payload, successText) {
    setBusy(true); setError(""); setMessage("");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.error || "Something went wrong.");
      else { setMessage(successText); await refresh(); }
    } catch { setError("Network error. Please try again."); }
    finally { setBusy(false); }
  }
  async function billingAction(path, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const res = await fetch(path, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) { window.location.href = data.url; return; }
      if (!res.ok) setError(data.error || "Something went wrong.");
      else setMessage(data.message || "Done.");
    } catch { setError("Network error. Please try again."); }
    finally { setBusy(false); }
  }

  return (
    <div className="grid cols2">
      <section className="card" aria-labelledby="profile-heading">
        <h2 id="profile-heading" style={{ marginTop: 0 }}>Profile</h2>
        {error && <div className="notice error" role="alert">{error}</div>}
        {message && <div className="notice success" role="status">{message}</div>}
        <p className="muted">Signed in as {user.email}</p>
        <form onSubmit={(e) => { e.preventDefault(); patch({ name }, "Profile updated."); }}>
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <button type="submit" className="btn" disabled={busy}>Save profile</button>
        </form>
        <h3>Change password</h3>
        <form onSubmit={(e) => { e.preventDefault(); patch(passwords, "Password changed."); setPasswords({ currentPassword: "", newPassword: "" }); }}>
          <div className="field">
            <label htmlFor="currentPassword">Current password</label>
            <input id="currentPassword" type="password" autoComplete="current-password" value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required />
          </div>
          <div className="field">
            <label htmlFor="newPassword">New password (at least 8 characters)</label>
            <input id="newPassword" type="password" autoComplete="new-password" value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required />
          </div>
          <button type="submit" className="btn ghost" disabled={busy}>Change password</button>
        </form>
      </section>
      <section className="card" aria-labelledby="plan-heading">
        <h2 id="plan-heading" style={{ marginTop: 0 }}>Your plan</h2>
        <p>Current plan: <strong>{planName(billing?.plan || user.plan)}</strong>
          {billing?.subscriptionStatus ? <> · subscription {billing.subscriptionStatus}</> : null}
          {billing?.cancelAtPeriodEnd ? " · cancellation scheduled at period end" : ""}</p>
        <div className="row">
          <Link href="/pricing" className="btn amber">See plans</Link>
          <button type="button" className="btn ghost" disabled={busy}
            onClick={() => billingAction("/api/billing/portal")}>Manage subscription</button>
          <button type="button" className="btn danger" disabled={busy}
            onClick={() => billingAction("/api/billing/cancel", "Cancel your subscription at the end of the paid period? Your circles and plans stay saved.")}>
            Cancel subscription
          </button>
        </div>
        <p className="muted">Payments are handled by Paddle, our merchant of record. ParhaiCircle never sees or stores your card or bank details. See the <Link href="/refund-policy">refund policy</Link>.</p>
        <button type="button" className="btn ghost" onClick={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          await refresh(); router.push("/"); router.refresh();
        }}>Log out</button>
      </section>
    </div>
  );
}
