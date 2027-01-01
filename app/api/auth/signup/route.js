import { mutate, id, notify } from "@/lib/db";
import { hashPassword, createSession, sessionCookie, publicUser } from "@/lib/auth";
import { json, fail, body, sendTemplateEmails } from "@/lib/api";
import { validateSignup, hasErrors, clean } from "@/lib/validate";
export async function POST(req) {
  const b = await body(req);
  const errors = validateSignup(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  try {
    const user = await mutate((db) => {
      const email = clean(b.email).toLowerCase();
      if (db.users.some((u) => u.email === email)) throw Object.assign(new Error("An account with this email already exists."), { status: 409 });
      const user = { id: id("user"), name: clean(b.name, 60), email, plan: "free", subscriptionStatus: null,
        paddleCustomerId: null, paddleSubscriptionId: null, passwordHash: hashPassword(b.password), createdAt: new Date().toISOString() };
      db.users.push(user);
      notify(db, user.id, "info", "Welcome to ParhaiCircle", "Create a study circle or join one with an invite code to get started.");
      return user;
    });
    await sendTemplateEmails([{ kind: "welcome", to: user.email, data: { name: user.name } }]);
    return json({ user: publicUser(user) }, 201, { "Set-Cookie": sessionCookie(createSession(user.id)) });
  } catch (e) { return fail(e.message, e.status || 500); }
}
