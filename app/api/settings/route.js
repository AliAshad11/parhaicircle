import { mutate } from "@/lib/db";
import { hashPassword, verifyPassword, publicUser } from "@/lib/auth";
import { json, fail, body, requireUser } from "@/lib/api";
import { clean } from "@/lib/validate";

// PATCH { name } updates profile; PATCH { currentPassword, newPassword } changes password.
export async function PATCH(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = await body(req);
  try {
    const user = await mutate((db) => {
      const user = db.users.find((u) => u.id === auth.user.id);
      if (b.name !== undefined) {
        if (clean(b.name).length < 2) throw Object.assign(new Error("Your name is required."), { status: 422 });
        user.name = clean(b.name, 60);
      }
      if (b.newPassword !== undefined) {
        if (!verifyPassword(b.currentPassword || "", user.passwordHash)) throw Object.assign(new Error("Current password is incorrect."), { status: 401 });
        if (String(b.newPassword).length < 8) throw Object.assign(new Error("New password must be at least 8 characters."), { status: 422 });
        user.passwordHash = hashPassword(b.newPassword);
      }
      return user;
    });
    return json({ user: publicUser(user) });
  } catch (e) { return fail(e.message, e.status || 500); }
}
