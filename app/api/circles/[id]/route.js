import { mutate, circleMember } from "@/lib/db";
import { json, fail, body, requireUser, publicCircle } from "@/lib/api";
import { validateCircle, hasErrors, clean } from "@/lib/validate";
import { goalProgress, attendanceStreak, detectAtRisk } from "@/lib/smart";

export async function GET(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id } = await params;
  const circle = auth.db.circles.find((c) => c.id === id);
  if (!circle) return fail("Circle not found.", 404);
  if (!circleMember(circle, auth.user.id)) return fail("You are not a member of this circle.", 403);
  const sessions = auth.db.sessions.filter((s) => s.circleId === id).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const goals = auth.db.goals.filter((g) => g.circleId === id)
    .map((g) => ({ ...g, progress: goalProgress(g) }));
  const plans = auth.db.plans.filter((p) => p.circleId === id);
  const memberStats = circle.members.map((m) => {
    const u = auth.db.users.find((x) => x.id === m.userId);
    return { userId: m.userId, name: u?.name || "Former member", role: m.role, ...attendanceStreak(sessions, m.userId) };
  });
  return json({
    circle: publicCircle(auth.db, circle),
    myRole: circleMember(circle, auth.user.id).role,
    sessions, goals, plans, memberStats,
    atRisk: detectAtRisk({ goals: auth.db.goals.filter((g) => g.circleId === id), sessions }),
  });
}

export async function PATCH(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id } = await params;
  const b = await body(req);
  const errors = validateCircle(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  try {
    const circle = await mutate((db) => {
      const circle = db.circles.find((c) => c.id === id);
      if (!circle) throw Object.assign(new Error("Circle not found."), { status: 404 });
      if (circle.organiserId !== auth.user.id) throw Object.assign(new Error("Only the circle organiser can edit this circle."), { status: 403 });
      circle.name = clean(b.name, 80);
      circle.subject = clean(b.subject, 60);
      circle.description = clean(b.description, 500);
      return circle;
    });
    return json({ circle: publicCircle(auth.db, circle) });
  } catch (e) { return fail(e.message, e.status || 500); }
}

export async function DELETE(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id } = await params;
  try {
    await mutate((db) => {
      const circle = db.circles.find((c) => c.id === id);
      if (!circle) throw Object.assign(new Error("Circle not found."), { status: 404 });
      if (circle.organiserId !== auth.user.id) throw Object.assign(new Error("Only the circle organiser can delete this circle."), { status: 403 });
      if (circle.demo) throw Object.assign(new Error("The demo circle cannot be deleted."), { status: 403 });
      db.circles = db.circles.filter((c) => c.id !== id);
      db.sessions = db.sessions.filter((s) => s.circleId !== id);
      db.goals = db.goals.filter((g) => g.circleId !== id);
      db.plans = db.plans.filter((p) => p.circleId !== id);
    });
    return json({ ok: true });
  } catch (e) { return fail(e.message, e.status || 500); }
}
