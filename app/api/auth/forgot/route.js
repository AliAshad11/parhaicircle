import { mutate } from "@/lib/db";
import { json, fail, body, sendTemplateEmails } from "@/lib/api";
import { clean, isEmail } from "@/lib/validate";
import { rateLimited, recordAttempt } from "@/lib/rateLimit";
import { issueReset, resetUrl } from "@/lib/reset";
export async function POST(req) {
  const b = await body(req);
  if (!isEmail(b.email)) return fail("Enter a valid email address.", 422, { email: "Enter a valid email address." });
  const email = clean(b.email).toLowerCase();
  const key = `forgot:${email}`;
  if (rateLimited(key, 5)) return fail("Too many reset requests. Please wait 15 minutes.", 429);
  recordAttempt(key);
  // Always respond the same way so the endpoint cannot be used to probe
  // which emails have accounts.
  const issued = await mutate((db) => {
    const user = db.users.find((u) => u.email === email);
    if (!user) return null;
    return { user, token: issueReset(db, user.id) };
  });
  if (issued) {
    await sendTemplateEmails([{ kind: "passwordReset", to: issued.user.email,
      data: { name: issued.user.name, resetUrl: resetUrl(issued.token) } }]);
  }
  return json({ ok: true, message: "If an account exists for that email, a password reset link has been sent." });
}
