import { mutate } from "@/lib/db";
import { json, fail, body } from "@/lib/api";
import { applyReset } from "@/lib/reset";
export async function POST(req) {
  const b = await body(req);
  const result = await mutate((db) => applyReset(db, b.token, b.password));
  if (result.error) return fail(result.error, result.status || 400);
  return json({ ok: true, message: "Password updated. You can now log in." });
}
