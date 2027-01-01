import { mutate, circleMember } from "@/lib/db";
import { json, fail, requireUser } from "@/lib/api";
export async function POST(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id } = await params;
  try {
    await mutate((db) => {
      const circle = db.circles.find((c) => c.id === id);
      if (!circle) throw Object.assign(new Error("Circle not found."), { status: 404 });
      if (!circleMember(circle, auth.user.id)) throw Object.assign(new Error("You are not a member of this circle."), { status: 403 });
      if (circle.organiserId === auth.user.id) throw Object.assign(new Error("Organisers cannot leave their own circle — delete it instead, or remove members first."), { status: 403 });
      circle.members = circle.members.filter((m) => m.userId !== auth.user.id);
    });
    return json({ ok: true });
  } catch (e) { return fail(e.message, e.status || 500); }
}
