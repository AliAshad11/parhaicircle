"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.error || "Something went wrong. Please try again.");
      else setMessage(data.message);
    } catch { setError("Network error. Please try again."); }
    finally { setBusy(false); }
  }
  if (!token) {
    return <div className="notice error" role="alert">This reset link is missing its token. Please request a new one from the <Link href="/forgot-password">forgot password page</Link>.</div>;
  }
  return (
    <form onSubmit={submit} noValidate>
      {error && <div className="notice error" role="alert">{error}</div>}
      {message && <div className="notice success" role="status">{message} <Link href="/login">Log in</Link></div>}
      <div className="field">
        <label htmlFor="password">New password (at least 8 characters)</label>
        <input id="password" type="password" autoComplete="new-password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <button type="submit" className="btn amber" disabled={busy} style={{ width: "100%" }}>
        {busy ? "Please wait…" : "Set new password"}
      </button>
    </form>
  );
}
