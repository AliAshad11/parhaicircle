"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "./AuthProvider";

export default function AdminPanel() {
  const { user, isPlatformAdmin, loading } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user || !isPlatformAdmin) return;
    fetch("/api/admin/overview")
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "Could not load admin data."); return d; })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [user, isPlatformAdmin]);

  if (loading) return <p className="muted">Loading…</p>;
  if (!user) return <div className="notice info">Please <Link href="/login">log in</Link> as the platform admin.</div>;
  if (!isPlatformAdmin) return <div className="notice error" role="alert">Only the platform admin (PLATFORM_ADMIN_EMAIL) can view this page.</div>;
  if (error) return <div className="notice error" role="alert">{error}</div>;
  if (!data) return <p className="muted">Loading platform overview…</p>;

  const stats = [
    ["Users", data.stats.users], ["Circles", data.stats.circles], ["Sessions", data.stats.sessions],
    ["Goals", data.stats.goals], ["Study plans", data.stats.plans], ["Paid users", data.stats.paidUsers],
    ["Messages", data.stats.messages], ["Unread messages", data.stats.unreadMessages],
  ];
  return (
    <div>
      <div className="grid cols3">
        {stats.map(([label, value]) => (
          <div key={label} className="card"><p className="muted" style={{ margin: 0 }}>{label}</p>
            <p style={{ fontSize: "2rem", margin: "4px 0" }}><strong>{value}</strong></p></div>
        ))}
      </div>
      <h2>Circles</h2>
      <div className="table-scroll"><table>
        <thead><tr><th>Name</th><th>Subject</th><th>Members</th><th>Invite code</th><th>Demo</th></tr></thead>
        <tbody>{data.circles.map((c) => (
          <tr key={c.id}><td>{c.name}</td><td>{c.subject}</td><td>{c.members}</td><td>{c.inviteCode}</td><td>{c.demo ? "Yes" : "No"}</td></tr>
        ))}</tbody>
      </table></div>
      <h2>Users</h2>
      <div className="table-scroll"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Plan</th><th>Subscription</th><th>Demo</th></tr></thead>
        <tbody>{data.users.map((u) => (
          <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.plan}</td><td>{u.subscriptionStatus || "—"}</td><td>{u.demo ? "Yes" : "No"}</td></tr>
        ))}</tbody>
      </table></div>
      <h2>Contact messages</h2>
      {data.messages.length === 0 ? <p className="muted">No messages yet.</p> : (
        <div className="table-scroll"><table>
          <thead><tr><th>From</th><th>Subject</th><th>Message</th><th>When</th></tr></thead>
          <tbody>{data.messages.map((m) => (
            <tr key={m.id}><td>{m.name}<br /><span className="muted">{m.email}</span></td><td>{m.subject}</td><td>{m.message}</td>
              <td>{new Date(m.createdAt).toLocaleString()}</td></tr>
          ))}</tbody>
        </table></div>
      )}
      <h2>Payment events</h2>
      {data.paymentEvents.length === 0 ? <p className="muted">No payment events yet. Events appear here after Paddle webhooks are configured and a checkout completes.</p> : (
        <div className="table-scroll"><table>
          <thead><tr><th>Type</th><th>Status</th><th>Amount</th><th>When</th></tr></thead>
          <tbody>{data.paymentEvents.map((p) => (
            <tr key={p.id}><td>{p.type}</td><td>{p.status}</td><td>{p.amount != null ? `${p.currency} ${p.amount}` : "—"}</td>
              <td>{new Date(p.createdAt).toLocaleString()}</td></tr>
          ))}</tbody>
        </table></div>
      )}
      <h2>Email log</h2>
      {data.emailLog.length === 0 ? <p className="muted">No emails logged yet. Without a Resend key, emails are logged as “skipped”.</p> : (
        <div className="table-scroll"><table>
          <thead><tr><th>Kind</th><th>To</th><th>Status</th><th>When</th></tr></thead>
          <tbody>{data.emailLog.map((e) => (
            <tr key={e.id}><td>{e.kind}</td><td>{e.to}</td><td>{e.status}</td><td>{new Date(e.createdAt).toLocaleString()}</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </div>
  );
}
