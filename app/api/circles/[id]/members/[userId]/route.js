import { mutate, circleMember, notify } from "@/lib/db";
import { json, fail, body, requireUser, publicCircle } from "@/lib/api";
import { planLimits } from "@/lib/plans";

// Organiser: PATCH { role: "member" | "mentor" } (mentor needs Circle Plus),
// DELETE removes the member.
export async function PATCH(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id, userId } = await params;
  const b = await body(req);
  if (!["member", "mentor"].includes(b.role)) return fail("Role must be member or mentor.", 422);
  if (b.role === "mentor" && !planLimits(auth.user.plan).mentorRole) {
    return fail("The mentor role is a Circle Plus feature. Upgrade to add mentors.", 403);
  }
  try {
    const circle = await mutate((db) => {
      const circle = db.circles.find((c) => c.id === id);
      if (!circle) throw Object.assign(new Error("Circle not found."), { status: 404 });
      if (circle.organiserId !== auth.user.id) throw Object.assign(new Error("Only the organiser can change roles."), { status: 403 });
      const member = circleMember(circle, userId);
      if (!member) throw Object.assign(new Error("That person is not in this circle."), { status: 404 });
      if (member.role === "organiser") throw Object.assign(new Error("The organiser role cannot be changed here."), { status: 403 });
      member.role = b.role;
      notify(db, userId, "info", "Your circle role changed", `You are now a ${b.role} in ${circle.name}.`);
      return circle;
    });
    return json({ circle: publicCircle(auth.db, circle) });
  } catch (e) { return fail(e.message, e.status || 500); }
}

export async function DELETE(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id, userId } = await params;
  try {
    const circle = await mutate((db) => {
      const circle = db.circles.find((c) => c.id === id);
      if (!circle) throw Object.assign(new Error("Circle not found."), { status: 404 });
      if (circle.organiserId !== auth.user.id) throw Object.assign(new Error("Only the organiser can remove members."), { status: 403 });
      if (userId === circle.organiserId) throw Object.assign(new Error("The organiser cannot be removed."), { status: 403 });
      if (!circleMember(circle, userId)) throw Object.assign(new Error("That person is not in this circle."), { status: 404 });
      circle.members = circle.members.filter((m) => m.userId !== userId);
      notify(db, userId, "info", "Removed from circle", `You were removed from ${circle.name} by the organiser.`);
      return circle;
    });
    return json({ circle: publicCircle(auth.db, circle) });
  } catch (e) { return fail(e.message, e.status || 500); }
}
