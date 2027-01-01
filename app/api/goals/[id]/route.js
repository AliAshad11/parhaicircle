import { mutate, id, circleMember } from "@/lib/db";
import { json, fail, body, requireUser } from "@/lib/api";
import { validateGoal, hasErrors, clean } from "@/lib/validate";
import { goalProgress } from "@/lib/smart";

// PATCH actions: { action: "checkin", amount, note }
//                { action: "edit", ...goal fields } (creator/organiser)
export async function PATCH(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id: goalId } = await params;
  const b = await body(req);
  try {
    const goal = await mutate((db) => {
      const goal = db.goals.find((g) => g.id === goalId);
      if (!goal) throw Object.assign(new Error("Goal not found."), { status: 404 });
      const circle = db.circles.find((c) => c.id === goal.circleId);
      const member = circleMember(circle, auth.user.id);
      if (!member) throw Object.assign(new Error("You are not a member of this circle."), { status: 403 });
      if (b.action === "checkin") {
        const amount = Number(b.amount);
        if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) throw Object.assign(new Error("Check-in amount must be a positive number."), { status: 422 });
        goal.checkIns ||= [];
        goal.checkIns.push({ id: id("checkin"), userId: auth.user.id, amount, note: clean(b.note, 200), at: new Date().toISOString() });
      } else if (b.action === "edit") {
        if (goal.createdBy !== auth.user.id && member.role !== "organiser") throw Object.assign(new Error("Only the goal creator or organiser can edit it."), { status: 403 });
        const errors = validateGoal(b);
        if (hasErrors(errors)) throw Object.assign(new Error("Please fix the highlighted fields."), { status: 422, errors });
        goal.title = clean(b.title, 160);
        goal.topic = clean(b.topic, 80);
        goal.target = Number(b.target ?? goal.target);
        goal.unit = clean(b.unit, 30) || goal.unit;
        goal.dueDate = b.dueDate ? String(b.dueDate).slice(0, 10) : null;
      } else {
        throw Object.assign(new Error("Unknown action."), { status: 422 });
      }
      return goal;
    });
    return json({ goal: { ...goal, progress: goalProgress(goal) } });
  } catch (e) { return fail(e.message, e.status || 500, e.errors); }
}

export async function DELETE(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { id: goalId } = await params;
  try {
    await mutate((db) => {
      const goal = db.goals.find((g) => g.id === goalId);
      if (!goal) throw Object.assign(new Error("Goal not found."), { status: 404 });
      const circle = db.circles.find((c) => c.id === goal.circleId);
      const member = circleMember(circle, auth.user.id);
      if (!member || (goal.createdBy !== auth.user.id && member.role !== "organiser")) {
        throw Object.assign(new Error("Only the goal creator or organiser can delete it."), { status: 403 });
      }
      db.goals = db.goals.filter((g) => g.id !== goalId);
    });
    return json({ ok: true });
  } catch (e) { return fail(e.message, e.status || 500); }
}
