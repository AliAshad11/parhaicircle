"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

const fmtDateTime = (v) => new Date(v).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const fmtDate = (v) => new Date(`${v}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

async function api(path, options = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong."), { errors: data.errors || {} });
  return data;
}

function PlanView({ plan }) {
  if (!plan) return null;
  const result = plan.result || plan;
  return (
    <div>
      <p className="muted">{result.method}</p>
      <p>
        <span className="badge">Exam {fmtDate(result.examDate)}</span>{" "}
        <span className="badge amber">{Math.round(result.totalStudyMinutes / 60 * 10) / 10} study hours planned</span>{" "}
        <span className="badge">{result.hoursPerDay} h/day</span>
      </p>
      {result.warnings?.map((w) => <div key={w} className="notice info">{w}</div>)}
      <h3>Time per topic</h3>
      <div className="table-scroll"><table>
        <thead><tr><th>Topic</th><th>Weight</th><th>Planned time</th></tr></thead>
        <tbody>{result.allocations.map((a) => (
          <tr key={a.name}><td>{a.name}{a.subject ? <span className="muted"> · {a.subject}</span> : null}</td>
            <td>{a.weight}</td><td>{Math.floor(a.minutes / 60)}h {a.minutes % 60}m</td></tr>
        ))}</tbody>
      </table></div>
      <h3>Day by day</h3>
      {result.days.map((day) => (
        <div key={day.date} className={`plan-day ${day.type}`}>
          <div className="row">
            <strong>{day.weekday} {fmtDate(day.date)}</strong>
            <span className="badge">{day.type}</span>
            {day.minutes > 0 && <span className="muted">{Math.floor(day.minutes / 60)}h {day.minutes % 60}m</span>}
          </div>
          {day.type === "rest" && <p className="muted" style={{ margin: "6px 0 0" }}>Rest day — no study scheduled.</p>}
          {day.type === "exam" && <p style={{ margin: "6px 0 0" }}>Exam day. Good luck — you prepared for this.</p>}
          {day.blocks.length > 0 && (
            <ul style={{ margin: "8px 0 0" }}>
              {day.blocks.map((b, i) => (
                <li key={i}>{b.topic} — {b.minutes} min <span className="muted">({b.pass})</span></li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("overview");
  const [circleDetail, setCircleDetail] = useState(null);
  const [busy, setBusy] = useState(false);

  const [circleForm, setCircleForm] = useState({ name: "", subject: "", description: "" });
  const [joinCode, setJoinCode] = useState("");
  const [sessionForm, setSessionForm] = useState({ title: "", topic: "", startsAt: "", durationMins: 90, location: "", onlineLink: "" });
  const [goalForm, setGoalForm] = useState({ title: "", topic: "", target: 100, unit: "questions", dueDate: "" });
  const [checkIns, setCheckIns] = useState({});
  const [planForm, setPlanForm] = useState({
    title: "", examDate: "", hoursPerDay: 3, restDay: "0", circleId: "",
    topics: [
      { name: "", subject: "", difficulty: 3, confidence: 3 },
      { name: "", subject: "", difficulty: 3, confidence: 3 },
      { name: "", subject: "", difficulty: 3, confidence: 3 },
    ],
  });
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [viewPlan, setViewPlan] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await api("/api/dashboard");
      setData(d);
    } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openCircle = useCallback(async (circleId) => {
    setBusy(true); setError("");
    try {
      const detail = await api(`/api/circles/${circleId}`);
      setCircleDetail(detail);
      setTab("circle");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }, []);

  async function act(fn, successText) {
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await fn();
      if (successText) setNotice(successText);
      await load();
      if (circleDetail && tab === "circle") {
        try { setCircleDetail(await api(`/api/circles/${circleDetail.circle.id}`)); }
        catch { setCircleDetail(null); setTab("overview"); }
      }
      return result;
    } catch (e) { setError(e.message); return null; }
    finally { setBusy(false); }
  }

  if (!data && !error) return <p className="muted">Loading your dashboard…</p>;
  if (error && !data) return (
    <div className="notice error" role="alert">{error} <Link href="/login">Log in</Link> to use your dashboard.</div>
  );

  const { user, circles, upcomingSessions, goals, plans, streak, atRisk, notifications } = data;

  return (
    <div>
      <div className="row">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 style={{ marginTop: 0 }}>Assalam-o-Alaikum, {user.name.split(" ")[0]}</h1>
          <p className="muted">
            Plan: <strong>{user.plan}</strong>
            {streak.marked > 0 && <> · Attendance {streak.rate}% ({streak.attended}/{streak.marked}) · Current streak {streak.streak} session{streak.streak === 1 ? "" : "s"}</>}
          </p>
        </div>
        <div className="spacer" />
        <button type="button" className="btn amber" onClick={() => setTab("plan")}>Generate study plan</button>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}
      {notice && <div className="notice success" role="status">{notice}</div>}

      <div className="tabs" role="tablist" aria-label="Dashboard sections">
        {[["overview", "Overview"], ["circles", "My circles"], ["plan", "Study-plan generator"]].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id || (id === "circles" && tab === "circle")}
            onClick={() => setTab(id)}>{label}</button>
        ))}
        {tab === "circle" && circleDetail && (
          <button type="button" role="tab" aria-selected="true">{circleDetail.circle.name}</button>
        )}
      </div>

      {tab === "overview" && (
        <div className="grid cols2 fade-in">
          <section className="card" aria-labelledby="upcoming-heading">
            <h2 id="upcoming-heading" style={{ marginTop: 0 }}>Upcoming sessions</h2>
            {upcomingSessions.length === 0
              ? <p className="muted">No upcoming sessions. Open a circle and schedule your first group study session.</p>
              : upcomingSessions.map((s) => (
                <div key={s.id} style={{ borderBottom: "1px solid var(--line)", padding: "10px 0" }}>
                  <strong>{s.title}</strong> <span className="badge">{s.circleName}</span>
                  <div className="muted">{fmtDateTime(s.startsAt)} · {s.durationMins} min{s.topic ? ` · ${s.topic}` : ""}</div>
                  <div className="muted">{s.onlineLink ? <a href={s.onlineLink}>Join online</a> : s.location}</div>
                  <div className="row" style={{ marginTop: 6 }}>
                    <span className="muted">RSVP:</span>
                    {["yes", "no"].map((v) => (
                      <button key={v} type="button" className="btn small ghost" disabled={busy}
                        aria-pressed={s.rsvps?.[user.id] === v}
                        onClick={() => act(() => api(`/api/sessions/${s.id}`, { method: "PATCH", body: JSON.stringify({ action: "rsvp", value: v }) }), `RSVP saved: ${v}.`)}>
                        {v === "yes" ? "Yes, coming" : "Can't make it"}{s.rsvps?.[user.id] === v ? " ✓" : ""}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </section>

          <section className="card" aria-labelledby="risk-heading">
            <h2 id="risk-heading" style={{ marginTop: 0 }}>At-risk topics</h2>
            {atRisk.length === 0
              ? <p className="muted">Nothing at risk right now. Keep checking in on goals and showing up to sessions.</p>
              : atRisk.map((r) => (
                <div key={r.topic} style={{ marginBottom: 12 }}>
                  <strong>{r.topic}</strong>{" "}
                  <span className={`badge ${r.risk === "high" ? "red" : "amber"}`}>{r.risk} risk</span>
                  <ul style={{ margin: "6px 0 0" }}>{r.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
                </div>
              ))}
            <h3>Notifications</h3>
            {notifications.length === 0 ? <p className="muted">No notifications yet.</p>
              : notifications.slice(0, 5).map((n) => (
                <p key={n.id} style={{ margin: "6px 0" }}><strong>{n.title}</strong><br /><span className="muted">{n.body}</span></p>
              ))}
          </section>

          <section className="card" aria-labelledby="goals-heading">
            <h2 id="goals-heading" style={{ marginTop: 0 }}>Shared goals</h2>
            {goals.length === 0
              ? <p className="muted">No goals yet. Open a circle and set a shared revision goal, like “200 genetics questions”.</p>
              : goals.map((g) => (
                <div key={g.id} style={{ marginBottom: 16 }}>
                  <strong>{g.title}</strong> <span className="badge">{g.circleName}</span>
                  <div className="progress" role="progressbar" aria-valuenow={g.progress.percent} aria-valuemin="0" aria-valuemax="100"
                    aria-label={`${g.title}: ${g.progress.percent}% complete`} style={{ margin: "8px 0" }}>
                    <div style={{ width: `${g.progress.percent}%` }} />
                  </div>
                  <span className="muted">{g.progress.done}/{g.progress.target} {g.unit} · {g.progress.percent}%{g.dueDate ? ` · due ${fmtDate(g.dueDate)}` : ""}</span>
                </div>
              ))}
          </section>

          <section className="card" aria-labelledby="plans-heading">
            <h2 id="plans-heading" style={{ marginTop: 0 }}>My study plans</h2>
            {plans.length === 0
              ? <p className="muted">No study plans yet. Generate a day-by-day plan for your next exam.</p>
              : plans.map((p) => (
                <div key={p.id} className="row" style={{ borderBottom: "1px solid var(--line)", padding: "10px 0" }}>
                  <div>
                    <strong>{p.title}</strong>
                    <div className="muted">Exam {fmtDate(p.result.examDate)} · {p.result.days.length} days</div>
                  </div>
                  <div className="spacer" />
                  <button type="button" className="btn small ghost" onClick={() => setViewPlan(viewPlan?.id === p.id ? null : p)}>
                    {viewPlan?.id === p.id ? "Hide" : "View plan"}
                  </button>
                  {user.plan === "circle-plus" && (
                    <a className="btn small ghost" href={`/api/plans/${p.id}/export?format=csv`}>Export CSV</a>
                  )}
                </div>
              ))}
            {viewPlan && <PlanView plan={viewPlan} />}
          </section>
        </div>
      )}

      {tab === "circles" && (
        <div className="fade-in">
          <div className="grid cols2">
            <section className="card" aria-labelledby="create-circle">
              <h2 id="create-circle" style={{ marginTop: 0 }}>Create a study circle</h2>
              <form onSubmit={(e) => { e.preventDefault(); act(async () => {
                const d = await api("/api/circles", { method: "POST", body: JSON.stringify(circleForm) });
                setCircleForm({ name: "", subject: "", description: "" });
                return d;
              }, "Circle created — share the invite code with your friends."); }}>
                <div className="field"><label htmlFor="circle-name">Circle name</label>
                  <input id="circle-name" value={circleForm.name} onChange={(e) => setCircleForm({ ...circleForm, name: e.target.value })} placeholder="Biology Revision Circle" required /></div>
                <div className="field"><label htmlFor="circle-subject">Subject</label>
                  <input id="circle-subject" value={circleForm.subject} onChange={(e) => setCircleForm({ ...circleForm, subject: e.target.value })} placeholder="Biology" required /></div>
                <div className="field"><label htmlFor="circle-desc">Description (optional)</label>
                  <textarea id="circle-desc" value={circleForm.description} onChange={(e) => setCircleForm({ ...circleForm, description: e.target.value })} placeholder="What is this circle revising, and for which exam?" /></div>
                <button type="submit" className="btn amber" disabled={busy}>Create circle</button>
              </form>
            </section>
            <section className="card" aria-labelledby="join-circle">
              <h2 id="join-circle" style={{ marginTop: 0 }}>Join with an invite code</h2>
              <form onSubmit={(e) => { e.preventDefault(); act(async () => {
                const d = await api("/api/circles/join", { method: "POST", body: JSON.stringify({ inviteCode: joinCode }) });
                setJoinCode("");
                return d;
              }, "You joined the circle."); }}>
                <div className="field"><label htmlFor="join-code">Invite code (6 characters)</label>
                  <input id="join-code" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="STUDY7" maxLength={10} required /></div>
                <button type="submit" className="btn" disabled={busy}>Join circle</button>
              </form>
              <p className="muted">Try the demo: join code <strong>STUDY7</strong> opens the seeded demo biology circle.</p>
            </section>
          </div>
          <h2>My circles</h2>
          {circles.length === 0
            ? <div className="notice info">You are not in any circle yet. Create one above, or join a friend's circle with their invite code. Studying together works better than studying alone.</div>
            : <div className="grid cols3">{circles.map((c) => (
              <article key={c.id} className="card">
                <h3 style={{ marginTop: 0 }}>{c.name}</h3>
                <p className="muted">{c.subject} · {c.members.length} member{c.members.length === 1 ? "" : "s"} · you are {c.myRole}</p>
                {c.description && <p>{c.description}</p>}
                <p>Invite code: <strong>{c.inviteCode}</strong>{c.demo && <> <span className="badge amber">Demo</span></>}</p>
                <button type="button" className="btn" disabled={busy} onClick={() => openCircle(c.id)}>Open circle</button>
              </article>
            ))}</div>}
        </div>
      )}

      {tab === "circle" && circleDetail && (() => {
        const { circle, myRole, sessions, goals: circleGoals, memberStats, atRisk: circleRisk } = circleDetail;
        const isOrganiser = myRole === "organiser";
        const canMarkAttendance = ["organiser", "mentor"].includes(myRole);
        return (
          <div className="fade-in">
            <div className="row">
              <div>
                <h2 style={{ margin: 0 }}>{circle.name}</h2>
                <p className="muted">{circle.subject} · invite code <strong>{circle.inviteCode}</strong> · you are {myRole}{circle.demo && <> · <span className="badge amber">Demo circle</span></>}</p>
                {circle.description && <p>{circle.description}</p>}
              </div>
              <div className="spacer" />
              {!isOrganiser && (
                <button type="button" className="btn danger" disabled={busy}
                  onClick={() => { if (window.confirm(`Leave ${circle.name}?`)) act(() => api(`/api/circles/${circle.id}/leave`, { method: "POST", body: "{}" }), "You left the circle.").then(() => { setCircleDetail(null); setTab("circles"); }); }}>
                  Leave circle
                </button>
              )}
              {isOrganiser && !circle.demo && (
                <button type="button" className="btn danger" disabled={busy}
                  onClick={() => { if (window.confirm(`Delete ${circle.name} and all its sessions and goals? This cannot be undone.`)) act(() => api(`/api/circles/${circle.id}`, { method: "DELETE" }), "Circle deleted.").then(() => { setCircleDetail(null); setTab("circles"); }); }}>
                  Delete circle
                </button>
              )}
            </div>

            {circleRisk.length > 0 && (
              <div className="notice info" role="status">
                <strong>At-risk topics in this circle:</strong>{" "}
                {circleRisk.map((r) => `${r.topic} (${r.risk})`).join(", ")}. Check the goals and attendance below.
              </div>
            )}

            <div className="grid cols2">
              <section className="card" aria-labelledby="members-heading">
                <h3 id="members-heading" style={{ marginTop: 0 }}>Members</h3>
                <div className="table-scroll"><table>
                  <thead><tr><th>Name</th><th>Role</th><th>Attendance</th>{isOrganiser && <th>Manage</th>}</tr></thead>
                  <tbody>{memberStats.map((m) => (
                    <tr key={m.userId}>
                      <td>{m.name}</td><td><span className="badge">{m.role}</span></td>
                      <td>{m.marked ? `${m.rate}% · streak ${m.streak}` : "No sessions marked yet"}</td>
                      {isOrganiser && (
                        <td>{m.role !== "organiser" && (
                          <span className="row">
                            <button type="button" className="btn small ghost" disabled={busy}
                              onClick={() => act(() => api(`/api/circles/${circle.id}/members/${m.userId}`, { method: "PATCH", body: JSON.stringify({ role: m.role === "mentor" ? "member" : "mentor" }) }), "Role updated.")}>
                              {m.role === "mentor" ? "Make member" : "Make mentor"}
                            </button>
                            <button type="button" className="btn small danger" disabled={busy}
                              onClick={() => { if (window.confirm(`Remove ${m.name} from this circle?`)) act(() => api(`/api/circles/${circle.id}/members/${m.userId}`, { method: "DELETE" }), "Member removed."); }}>
                              Remove
                            </button>
                          </span>
                        )}</td>
                      )}
                    </tr>
                  ))}</tbody>
                </table></div>
                {isOrganiser && user.plan !== "circle-plus" && <p className="muted">Mentor role needs Circle Plus — <Link href="/pricing">see plans</Link>.</p>}
              </section>

              <section className="card" aria-labelledby="schedule-heading">
                <h3 id="schedule-heading" style={{ marginTop: 0 }}>Schedule a group study session</h3>
                <form onSubmit={(e) => { e.preventDefault(); act(async () => {
                  const d = await api(`/api/circles/${circle.id}/sessions`, { method: "POST", body: JSON.stringify(sessionForm) });
                  setSessionForm({ title: "", topic: "", startsAt: "", durationMins: 90, location: "", onlineLink: "" });
                  return d;
                }, "Session scheduled — members have been notified."); }}>
                  <div className="field"><label htmlFor="session-title">Session title</label>
                    <input id="session-title" value={sessionForm.title} onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })} placeholder="Genetics problems practice" required /></div>
                  <div className="field"><label htmlFor="session-topic">Topic</label>
                    <input id="session-topic" value={sessionForm.topic} onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })} placeholder="Genetics" /></div>
                  <div className="field"><label htmlFor="session-when">Date and time</label>
                    <input id="session-when" type="datetime-local" value={sessionForm.startsAt} onChange={(e) => setSessionForm({ ...sessionForm, startsAt: e.target.value })} required /></div>
                  <div className="field"><label htmlFor="session-duration">Duration (minutes)</label>
                    <input id="session-duration" type="number" min="15" max="480" value={sessionForm.durationMins} onChange={(e) => setSessionForm({ ...sessionForm, durationMins: Number(e.target.value) })} required /></div>
                  <div className="field"><label htmlFor="session-location">Location</label>
                    <input id="session-location" value={sessionForm.location} onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })} placeholder="Library, table 4" /></div>
                  <div className="field"><label htmlFor="session-link">Or online meeting link</label>
                    <input id="session-link" type="url" value={sessionForm.onlineLink} onChange={(e) => setSessionForm({ ...sessionForm, onlineLink: e.target.value })} placeholder="https://meet.example.com/study" /></div>
                  <button type="submit" className="btn amber" disabled={busy}>Schedule session</button>
                </form>
              </section>
            </div>

            <section className="card" aria-labelledby="sessions-heading" style={{ marginTop: 18 }}>
              <h3 id="sessions-heading" style={{ marginTop: 0 }}>Sessions</h3>
              {sessions.length === 0
                ? <p className="muted">No sessions yet. Schedule the first one above.</p>
                : sessions.map((s) => (
                  <div key={s.id} style={{ borderBottom: "1px solid var(--line)", padding: "12px 0" }}>
                    <strong>{s.title}</strong> <span className="muted">{fmtDateTime(s.startsAt)} · {s.durationMins} min{s.topic ? ` · ${s.topic}` : ""}</span>
                    <div className="muted">{s.onlineLink ? <a href={s.onlineLink}>Join online</a> : s.location}</div>
                    <div className="row" style={{ marginTop: 6 }}>
                      <span className="muted">RSVP:</span>
                      {["yes", "no"].map((v) => (
                        <button key={v} type="button" className="btn small ghost" disabled={busy} aria-pressed={s.rsvps?.[user.id] === v}
                          onClick={() => act(() => api(`/api/sessions/${s.id}`, { method: "PATCH", body: JSON.stringify({ action: "rsvp", value: v }) }), `RSVP saved: ${v}.`)}>
                          {v === "yes" ? "Yes" : "No"}{s.rsvps?.[user.id] === v ? " ✓" : ""}
                        </button>
                      ))}
                      <span className="muted">
                        {Object.values(s.rsvps || {}).filter((v) => v === "yes").length} coming
                      </span>
                      {(s.createdBy === user.id || isOrganiser) && (
                        <button type="button" className="btn small danger" disabled={busy}
                          onClick={() => { if (window.confirm("Delete this session?")) act(() => api(`/api/sessions/${s.id}`, { method: "DELETE" }), "Session deleted."); }}>
                          Delete
                        </button>
                      )}
                    </div>
                    {canMarkAttendance && (
                      <div style={{ marginTop: 8 }}>
                        <span className="muted">Mark attendance: </span>
                        {circle.members.map((m) => (
                          <button key={m.userId} type="button" className="btn small ghost" disabled={busy} style={{ marginRight: 6 }}
                            aria-pressed={Boolean(s.attendance?.[m.userId])}
                            onClick={() => act(() => api(`/api/sessions/${s.id}`, { method: "PATCH", body: JSON.stringify({ action: "attendance", userId: m.userId, present: !s.attendance?.[m.userId] }) }), "Attendance updated.")}>
                            {m.name.split(" ")[0]} {s.attendance?.[m.userId] ? "✓ present" : "absent"}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
            </section>

            <div className="grid cols2" style={{ marginTop: 18 }}>
              <section className="card" aria-labelledby="circle-goals">
                <h3 id="circle-goals" style={{ marginTop: 0 }}>Shared goals</h3>
                {circleGoals.length === 0
                  ? <p className="muted">No goals yet. Set one so the circle can track revision together.</p>
                  : circleGoals.map((g) => (
                    <div key={g.id} style={{ marginBottom: 18 }}>
                      <strong>{g.title}</strong>
                      <div className="progress" role="progressbar" aria-valuenow={g.progress.percent} aria-valuemin="0" aria-valuemax="100"
                        aria-label={`${g.title}: ${g.progress.percent}% complete`} style={{ margin: "8px 0" }}>
                        <div style={{ width: `${g.progress.percent}%` }} />
                      </div>
                      <span className="muted">{g.progress.done}/{g.progress.target} {g.unit} · {g.progress.percent}%{g.dueDate ? ` · due ${fmtDate(g.dueDate)}` : ""}</span>
                      <form className="row" style={{ marginTop: 8 }} onSubmit={(e) => { e.preventDefault();
                        const amount = Number(checkIns[g.id] || 0);
                        act(() => api(`/api/goals/${g.id}`, { method: "PATCH", body: JSON.stringify({ action: "checkin", amount }) }), "Check-in saved. Well done!");
                        setCheckIns({ ...checkIns, [g.id]: "" });
                      }}>
                        <label htmlFor={`checkin-${g.id}`} className="muted">Check in ({g.unit})</label>
                        <input id={`checkin-${g.id}`} type="number" min="1" style={{ width: 110 }} value={checkIns[g.id] || ""}
                          onChange={(e) => setCheckIns({ ...checkIns, [g.id]: e.target.value })} required />
                        <button type="submit" className="btn small amber" disabled={busy}>Check in</button>
                        {(g.createdBy === user.id || isOrganiser) && (
                          <button type="button" className="btn small danger" disabled={busy}
                            onClick={() => { if (window.confirm("Delete this goal?")) act(() => api(`/api/goals/${g.id}`, { method: "DELETE" }), "Goal deleted."); }}>
                            Delete goal
                          </button>
                        )}
                      </form>
                    </div>
                  ))}
              </section>
              <section className="card" aria-labelledby="new-goal">
                <h3 id="new-goal" style={{ marginTop: 0 }}>New shared goal</h3>
                <form onSubmit={(e) => { e.preventDefault(); act(async () => {
                  const d = await api(`/api/circles/${circle.id}/goals`, { method: "POST", body: JSON.stringify(goalForm) });
                  setGoalForm({ title: "", topic: "", target: 100, unit: "questions", dueDate: "" });
                  return d;
                }, "Goal created."); }}>
                  <div className="field"><label htmlFor="goal-title">Goal title</label>
                    <input id="goal-title" value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} placeholder="Finish 200 genetics practice questions" required /></div>
                  <div className="field"><label htmlFor="goal-topic">Topic</label>
                    <input id="goal-topic" value={goalForm.topic} onChange={(e) => setGoalForm({ ...goalForm, topic: e.target.value })} placeholder="Genetics" /></div>
                  <div className="field"><label htmlFor="goal-target">Target amount</label>
                    <input id="goal-target" type="number" min="1" value={goalForm.target} onChange={(e) => setGoalForm({ ...goalForm, target: Number(e.target.value) })} required /></div>
                  <div className="field"><label htmlFor="goal-unit">Unit</label>
                    <input id="goal-unit" value={goalForm.unit} onChange={(e) => setGoalForm({ ...goalForm, unit: e.target.value })} placeholder="questions, pages, diagrams…" /></div>
                  <div className="field"><label htmlFor="goal-due">Due date</label>
                    <input id="goal-due" type="date" value={goalForm.dueDate} onChange={(e) => setGoalForm({ ...goalForm, dueDate: e.target.value })} /></div>
                  <button type="submit" className="btn amber" disabled={busy}>Create goal</button>
                </form>
              </section>
            </div>
          </div>
        );
      })()}

      {tab === "plan" && (
        <div className="fade-in">
          <section className="card" aria-labelledby="plan-gen-heading">
            <h2 id="plan-gen-heading" style={{ marginTop: 0 }}>Smart study-plan generator</h2>
            <p className="muted">
              Tell ParhaiCircle your exam date and topics. The scheduling logic gives the most minutes to topics that are
              hard and that you feel least confident about (difficulty × (6 − confidence)), spreads revision passes across
              the days, adds weekly mock tests and protects a light buffer day before the exam.
              {user.plan === "free" && <> Free plan: up to 6 topics. <Link href="/pricing">Pro</Link> removes the limit.</>}
            </p>
            <form onSubmit={(e) => { e.preventDefault(); act(async () => {
              const payload = {
                ...planForm,
                restDay: planForm.restDay === "" ? null : Number(planForm.restDay),
                topics: planForm.topics.filter((t) => t.name.trim()),
              };
              const d = await api("/api/plans/generate", { method: "POST", body: JSON.stringify(payload) });
              setGeneratedPlan(d.plan);
              return d;
            }, "Study plan generated and saved to your dashboard."); }}>
              <div className="grid cols2">
                <div className="field"><label htmlFor="plan-title">Plan title</label>
                  <input id="plan-title" value={planForm.title} onChange={(e) => setPlanForm({ ...planForm, title: e.target.value })} placeholder="Biology final exam plan" /></div>
                <div className="field"><label htmlFor="plan-exam">Exam date</label>
                  <input id="plan-exam" type="date" value={planForm.examDate} onChange={(e) => setPlanForm({ ...planForm, examDate: e.target.value })} required /></div>
                <div className="field"><label htmlFor="plan-hours">Study hours per day</label>
                  <input id="plan-hours" type="number" min="0.5" max="16" step="0.5" value={planForm.hoursPerDay}
                    onChange={(e) => setPlanForm({ ...planForm, hoursPerDay: Number(e.target.value) })} required /></div>
                <div className="field"><label htmlFor="plan-rest">Weekly rest day</label>
                  <select id="plan-rest" value={planForm.restDay} onChange={(e) => setPlanForm({ ...planForm, restDay: e.target.value })}>
                    <option value="">No rest day</option>
                    {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d, i) => (
                      <option key={d} value={i}>{d}</option>
                    ))}
                  </select></div>
                <div className="field"><label htmlFor="plan-circle">Attach to a circle (optional)</label>
                  <select id="plan-circle" value={planForm.circleId} onChange={(e) => setPlanForm({ ...planForm, circleId: e.target.value })}>
                    <option value="">Just for me</option>
                    {circles.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select></div>
              </div>
              <h3>Topics</h3>
              {planForm.topics.map((topic, i) => (
                <div key={i} className="row" style={{ alignItems: "end", marginBottom: 10 }}>
                  <div style={{ flex: "2 1 180px" }}>
                    <label htmlFor={`topic-name-${i}`}>Topic {i + 1}</label>
                    <input id={`topic-name-${i}`} value={topic.name} placeholder="Genetics"
                      onChange={(e) => { const topics = [...planForm.topics]; topics[i] = { ...topics[i], name: e.target.value }; setPlanForm({ ...planForm, topics }); }} />
                  </div>
                  <div style={{ flex: "1 1 120px" }}>
                    <label htmlFor={`topic-subject-${i}`}>Subject</label>
                    <input id={`topic-subject-${i}`} value={topic.subject} placeholder="Biology"
                      onChange={(e) => { const topics = [...planForm.topics]; topics[i] = { ...topics[i], subject: e.target.value }; setPlanForm({ ...planForm, topics }); }} />
                  </div>
                  <div style={{ flex: "1 1 110px" }}>
                    <label htmlFor={`topic-diff-${i}`}>Difficulty (1–5)</label>
                    <select id={`topic-diff-${i}`} value={topic.difficulty}
                      onChange={(e) => { const topics = [...planForm.topics]; topics[i] = { ...topics[i], difficulty: Number(e.target.value) }; setPlanForm({ ...planForm, topics }); }}>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div style={{ flex: "1 1 110px" }}>
                    <label htmlFor={`topic-conf-${i}`}>Confidence (1–5)</label>
                    <select id={`topic-conf-${i}`} value={topic.confidence}
                      onChange={(e) => { const topics = [...planForm.topics]; topics[i] = { ...topics[i], confidence: Number(e.target.value) }; setPlanForm({ ...planForm, topics }); }}>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  {planForm.topics.length > 1 && (
                    <button type="button" className="btn small danger"
                      onClick={() => setPlanForm({ ...planForm, topics: planForm.topics.filter((_, j) => j !== i) })}>
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <div className="row">
                <button type="button" className="btn ghost"
                  onClick={() => setPlanForm({ ...planForm, topics: [...planForm.topics, { name: "", subject: "", difficulty: 3, confidence: 3 }] })}>
                  Add topic
                </button>
                <button type="submit" className="btn amber" disabled={busy}>{busy ? "Generating…" : "Generate my study plan"}</button>
              </div>
            </form>
          </section>
          {generatedPlan && (
            <section className="card" style={{ marginTop: 18 }} aria-labelledby="generated-heading">
              <h2 id="generated-heading" style={{ marginTop: 0 }}>{generatedPlan.title}</h2>
              <PlanView plan={generatedPlan} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
