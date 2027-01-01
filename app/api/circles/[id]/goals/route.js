import { mutate, id, circleMember } from "@/lib/db";
import { json, fail, body, requireUser } from "@/lib/api";
import { validateGoal, hasErrors, clean } from "@/lib/validate";
import { goalProgress } from "@/lib/smart";

export async function POST(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id: circleId } = await params;
  const b = await body(req);
  const errors = validateGoal(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  try {
    const goal = await mutate((db) => {
      const circle = db.circles.find((c) => c.id === circleId);
      if (!circle) throw Object.assign(new Error("Circle not found."), { status: 404 });
      if (!circleMember(circle, auth.user.id)) throw Object.assign(new Error("You are not a member of this circle."), { status: 403 });
      const goal = {
        id: id("goal"), circleId, title: clean(b.title, 160), topic: clean(b.topic, 80),
        target: Number(b.target ?? 100), unit: clean(b.unit, 30) || "items",
        dueDate: b.dueDate ? String(b.dueDate).slice(0, 10) : null,
        checkIns: [], createdBy: auth.user.id, createdAt: new Date().toISOString(),
      };
      db.goals.push(goal);
      return goal;
    });
    return json({ goal: { ...goal, progress: goalProgress(goal) } }, 201);
  } catch (e) { return fail(e.message, e.status || 500); }
}
