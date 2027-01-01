import { mutate, circleMember } from "@/lib/db";
import { json, fail, body, requireUser } from "@/lib/api";
import { validateSession, hasErrors, clean } from "@/lib/validate";

// PATCH actions: { action: "rsvp", value: "yes"|"no" }
//                { action: "attendance", userId, present: true|false } (organiser/mentor)
//                { action: "edit", ...session fields } (creator/organiser)
export async function PATCH(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id } = await params;
  const b = await body(req);
  try {
    const session = await mutate((db) => {
      const session = db.sessions.find((s) => s.id === id);
      if (!session) throw Object.assign(new Error("Session not found."), { status: 404 });
      const circle = db.circles.find((c) => c.id === session.circleId);
      const member = circleMember(circle, auth.user.id);
      if (!member) throw Object.assign(new Error("You are not a member of this circle."), { status: 403 });
      if (b.action === "rsvp") {
        if (!["yes", "no"].includes(b.value)) throw Object.assign(new Error("RSVP must be yes or no."), { status: 422 });
        session.rsvps ||= {};
        session.rsvps[auth.user.id] = b.value;
      } else if (b.action === "attendance") {
        if (!["organiser", "mentor"].includes(member.role)) throw Object.assign(new Error("Only the organiser or a mentor can mark attendance."), { status: 403 });
        if (!circleMember(circle, b.userId)) throw Object.assign(new Error("That person is not in this circle."), { status: 422 });
        session.attendance ||= {};
        session.attendance[b.userId] = Boolean(b.present);
      } else if (b.action === "edit") {
        if (session.createdBy !== auth.user.id && member.role !== "organiser") throw Object.assign(new Error("Only the session creator or organiser can edit it."), { status: 403 });
        const errors = validateSession(b);
        if (hasErrors(errors)) throw Object.assign(new Error("Please fix the highlighted fields."), { status: 422, errors });
        session.title = clean(b.title, 120);
        session.topic = clean(b.topic, 80);
        session.startsAt = new Date(b.startsAt).toISOString();
        session.durationMins = Number(b.durationMins ?? 60);
        session.location = clean(b.location, 160);
        session.onlineLink = clean(b.onlineLink, 500);
      } else {
        throw Object.assign(new Error("Unknown action."), { status: 422 });
      }
      return session;
    });
    return json({ session });
  } catch (e) { return fail(e.message, e.status || 500, e.errors); }
}

export async function DELETE(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id } = await params;
  try {
    await mutate((db) => {
      const session = db.sessions.find((s) => s.id === id);
      if (!session) throw Object.assign(new Error("Session not found."), { status: 404 });
      const circle = db.circles.find((c) => c.id === session.circleId);
      const member = circleMember(circle, auth.user.id);
      if (!member || (session.createdBy !== auth.user.id && member.role !== "organiser")) {
        throw Object.assign(new Error("Only the session creator or organiser can delete it."), { status: 403 });
      }
      db.sessions = db.sessions.filter((s) => s.id !== id);
    });
    return json({ ok: true });
  } catch (e) { return fail(e.message, e.status || 500); }
}
