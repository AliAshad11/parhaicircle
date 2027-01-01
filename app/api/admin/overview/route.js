import { json, requirePlatformAdmin } from "@/lib/api";
import { publicUser } from "@/lib/auth";
export async function GET(req) {
  const auth = await requirePlatformAdmin(req);
  if (auth.error) return auth.error;
  const { db } = auth;
  return json({
    stats: {
      users: db.users.length,
      circles: db.circles.length,
      sessions: db.sessions.length,
      goals: db.goals.length,
      plans: db.plans.length,
      paidUsers: db.users.filter((u) => u.plan && u.plan !== "free").length,
      messages: db.messages.length,
      unreadMessages: db.messages.filter((m) => !m.read).length,
    },
    users: db.users.map(publicUser),
    circles: db.circles.map((c) => ({ id: c.id, name: c.name, subject: c.subject, members: c.members.length, inviteCode: c.inviteCode, demo: Boolean(c.demo), createdAt: c.createdAt })),
    messages: db.messages.slice(0, 50),
    paymentEvents: db.paymentEvents.slice(0, 50),
    emailLog: db.emailLog.slice(0, 50),
  });
}
