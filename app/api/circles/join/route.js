import { mutate, circleMember, notify } from "@/lib/db";
import { json, fail, body, requireUser, publicCircle } from "@/lib/api";
import { normaliseInviteCode, isValidInviteCode } from "@/lib/smart";
import { planLimits } from "@/lib/plans";

export async function POST(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = await body(req);
  const code = normaliseInviteCode(b.inviteCode);
  if (!isValidInviteCode(code)) return fail("Enter the 6-character invite code from your circle organiser.", 422, { inviteCode: "Invite codes are 6 characters, like STUDY7." });
  try {
    const circle = await mutate((db) => {
      const circle = db.circles.find((c) => c.inviteCode === code);
      if (!circle) throw Object.assign(new Error("No circle found with that invite code. Check the code and try again."), { status: 404 });
      if (circleMember(circle, auth.user.id)) throw Object.assign(new Error("You are already a member of this circle."), { status: 409 });
      const organiser = db.users.find((u) => u.id === circle.organiserId);
      const cap = planLimits(organiser?.plan).membersPerCircle;
      if (circle.members.length >= cap) throw Object.assign(new Error(`This circle is full (${cap} members on the organiser's plan).`), { status: 403 });
      circle.members.push({ userId: auth.user.id, role: "member", joinedAt: new Date().toISOString() });
      notify(db, circle.organiserId, "info", "New circle member", `${auth.user.name} joined ${circle.name}.`);
      return circle;
    });
    return json({ circle: publicCircle(auth.db, circle) });
  } catch (e) { return fail(e.message, e.status || 500); }
}
