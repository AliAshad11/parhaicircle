import { json, currentUser } from "@/lib/api";
import { isPlatformAdmin } from "@/lib/admin";
export async function GET(req) {
  const auth = await currentUser(req);
  if (!auth) return json({ user: null });
  return json({ user: auth.safe, isPlatformAdmin: isPlatformAdmin(auth.user) });
}
