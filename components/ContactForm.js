"use client";
import { useState } from "react";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMessage(""); setErrors({});
    try {
      const res = await fetch("/api/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setErrors(data.errors || {}); setMessage(data.error || "Something went wrong."); }
      else { setMessage(data.message); setForm({ name: "", email: "", subject: "", message: "", website: "" }); }
    } catch { setMessage("Network error. Please try again."); }
    finally { setBusy(false); }
  }
  const field = (id, label, props = {}) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={form[id]} onChange={(e) => setForm({ ...form, [id]: e.target.value })} {...props} />
      {errors[id] && <p className="field-error">{errors[id]}</p>}
    </div>
  );
  return (
    <form onSubmit={submit} noValidate>
      {message && <div className={Object.keys(errors).length ? "notice error" : "notice success"} role="status">{message}</div>}
      {field("name", "Your name", { autoComplete: "name", required: true })}
      {field("email", "Email", { type: "email", autoComplete: "email", required: true })}
      {field("subject", "Subject", { required: true })}
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Website (leave blank)</label>
        <input id="website" tabIndex={-1} autoComplete="off" value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })} />
      </div>
      <button type="submit" className="btn amber" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
