import { mutate, id, circleMember, notify } from "@/lib/db";
import { json, fail, body, requireUser } from "@/lib/api";
import { validateSession, hasErrors, clean } from "@/lib/validate";

export async function POST(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id: circleId } = await params;
  const b = await body(req);
  const errors = validateSession(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  try {
    const session = await mutate((db) => {
      const circle = db.circles.find((c) => c.id === circleId);
      if (!circle) throw Object.assign(new Error("Circle not found."), { status: 404 });
      if (!circleMember(circle, auth.user.id)) throw Object.assign(new Error("You are not a member of this circle."), { status: 403 });
      const session = {
        id: id("session"), circleId, title: clean(b.title, 120), topic: clean(b.topic, 80),
        startsAt: new Date(b.startsAt).toISOString(), durationMins: Number(b.durationMins ?? 60),
        location: clean(b.location, 160), onlineLink: clean(b.onlineLink, 500),
        rsvps: { [auth.user.id]: "yes" }, attendance: {},
        createdBy: auth.user.id, createdAt: new Date().toISOString(),
      };
      db.sessions.push(session);
      for (const m of circle.members) {
        if (m.userId !== auth.user.id) notify(db, m.userId, "info", "New study session", `${session.title} in ${circle.name}.`);
      }
      return session;
    });
    return json({ session }, 201);
  } catch (e) { return fail(e.message, e.status || 500); }
}
