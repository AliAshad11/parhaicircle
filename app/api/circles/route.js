import { mutate, id, circleMember } from "@/lib/db";
import { json, fail, body, requireUser, publicCircle } from "@/lib/api";
import { validateCircle, hasErrors, clean } from "@/lib/validate";
import { generateInviteCode } from "@/lib/smart";
import { planLimits } from "@/lib/plans";

export async function GET(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const mine = auth.db.circles.filter((c) => circleMember(c, auth.user.id));
  return json({ circles: mine.map((c) => publicCircle(auth.db, c)) });
}

export async function POST(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = await body(req);
  const errors = validateCircle(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  try {
    const circle = await mutate((db) => {
      const organised = db.circles.filter((c) => c.organiserId === auth.user.id && !c.demo).length;
      const limit = planLimits(auth.user.plan).circlesOrganised;
      if (organised >= limit) throw Object.assign(new Error("Your Free plan includes 1 circle. Upgrade to Pro for unlimited circles."), { status: 403 });
      let inviteCode = generateInviteCode();
      while (db.circles.some((c) => c.inviteCode === inviteCode)) inviteCode = generateInviteCode();
      const circle = {
        id: id("circle"), name: clean(b.name, 80), subject: clean(b.subject, 60),
        description: clean(b.description, 500), inviteCode, organiserId: auth.user.id,
        members: [{ userId: auth.user.id, role: "organiser", joinedAt: new Date().toISOString() }],
        createdAt: new Date().toISOString(),
      };
      db.circles.push(circle);
      return circle;
    });
    const db = auth.db;
    return json({ circle: publicCircle(db, circle) }, 201);
  } catch (e) { return fail(e.message, e.status || 500); }
}
