import { loadDb } from "@/lib/db";
import { verifyPassword, createSession, sessionCookie, publicUser } from "@/lib/auth";
import { json, fail, body } from "@/lib/api";
import { clean } from "@/lib/validate";
import { loginRateLimited, recordLoginFailure, clearLoginFailures } from "@/lib/rateLimit";
export async function POST(req) {
  const b = await body(req);
  const email = clean(b.email).toLowerCase();
  const key = `login:${email}`;
  if (loginRateLimited(key)) return fail("Too many failed attempts. Please wait 15 minutes and try again.", 429);
  const db = await loadDb();
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(b.password || "", user.passwordHash)) {
    recordLoginFailure(key);
    return fail("Email or password is incorrect.", 401);
  }
  clearLoginFailures(key);
  return json({ user: publicUser(user) }, 200, { "Set-Cookie": sessionCookie(createSession(user.id)) });
}
