"use client";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.error || "Something went wrong. Please try again.");
      else setMessage(data.message);
    } catch { setError("Network error. Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} noValidate>
      {error && <div className="notice error" role="alert">{error}</div>}
      {message && <div className="notice success" role="status">{message}</div>}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <button type="submit" className="btn amber" disabled={busy} style={{ width: "100%" }}>
        {busy ? "Please wait…" : "Send reset link"}
      </button>
      <p className="muted" style={{ textAlign: "center" }}><Link href="/login">Back to log in</Link></p>
    </form>
  );
}
