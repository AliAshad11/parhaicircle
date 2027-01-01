"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export default function AuthForm({ mode }) {
  const router = useRouter();
  const { refresh } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMessage(""); setErrors({});
    try {
      const res = await fetch(isSignup ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.errors || {});
        setMessage(data.error || "Something went wrong. Please try again.");
        return;
      }
      await refresh();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setMessage("Network error. Please check your connection and try again.");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} noValidate>
      {message && <div className="notice error" role="alert">{message}</div>}
      {isSignup && (
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" autoComplete="name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
      )}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        {errors.email && <p className="field-error">{errors.email}</p>}
      </div>
      <div className="field">
        <label htmlFor="password">Password{isSignup ? " (at least 8 characters)" : ""}</label>
        <input id="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"}
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        {errors.password && <p className="field-error">{errors.password}</p>}
      </div>
      <button type="submit" className="btn amber" disabled={busy} style={{ width: "100%" }}>
        {busy ? "Please wait…" : isSignup ? "Create free account" : "Log in"}
      </button>
      <p className="muted" style={{ textAlign: "center" }}>
        {isSignup
          ? <>Already have an account? <Link href="/login">Log in</Link></>
          : <>New to ParhaiCircle? <Link href="/signup">Sign up free</Link> · <Link href="/forgot-password">Forgot password?</Link></>}
      </p>
    </form>
  );
}
