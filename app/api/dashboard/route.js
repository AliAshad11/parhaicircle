import { json, requireUser, publicCircle } from "@/lib/api";
import { circleMember } from "@/lib/db";
import { goalProgress, attendanceStreak, detectAtRisk } from "@/lib/smart";
import { isPlatformAdmin } from "@/lib/admin";

export async function GET(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const { db, user } = auth;
  const circles = db.circles.filter((c) => circleMember(c, user.id));
  const circleIds = new Set(circles.map((c) => c.id));
  const now = Date.now();
  const upcomingSessions = db.sessions
    .filter((s) => circleIds.has(s.circleId) && new Date(s.startsAt).getTime() >= now - 2 * 60 * 60 * 1000)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    .slice(0, 10)
    .map((s) => ({ ...s, circleName: circles.find((c) => c.id === s.circleId)?.name || "" }));
  const goals = db.goals.filter((g) => circleIds.has(g.circleId))
    .map((g) => ({ ...g, progress: goalProgress(g), circleName: circles.find((c) => c.id === g.circleId)?.name || "" }));
  const mySessions = db.sessions.filter((s) => circleIds.has(s.circleId));
  const plans = db.plans.filter((p) => p.userId === user.id).slice(0, 5);
  return json({
    user: auth.safe,
    isPlatformAdmin: isPlatformAdmin(user),
    circles: circles.map((c) => ({ ...publicCircle(db, c), myRole: circleMember(c, user.id).role })),
    upcomingSessions, goals, plans,
    streak: attendanceStreak(mySessions, user.id),
    atRisk: detectAtRisk({ goals: db.goals.filter((g) => circleIds.has(g.circleId)), sessions: mySessions }),
    notifications: db.notifications.filter((n) => n.userId === user.id).slice(0, 10),
  });
}
