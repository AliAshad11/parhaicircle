import { json, requireUser } from "@/lib/api";
export async function GET(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const mine = auth.db.plans.filter((p) => p.userId === auth.user.id);
  return json({ plans: mine });
}
