import { fail, requireUser } from "@/lib/api";
import { planLimits } from "@/lib/plans";

// Circle Plus export: ?format=csv (default) or ?format=json.
export async function GET(req, { params }) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  if (!planLimits(auth.user.plan).exports) return fail("Study-plan exports are a Circle Plus feature.", 403);
  const { id } = await params;
  const plan = auth.db.plans.find((p) => p.id === id && p.userId === auth.user.id);
  if (!plan) return fail("Plan not found.", 404);
  const format = new URL(req.url).searchParams.get("format") || "csv";
  if (format === "json") {
    return new Response(JSON.stringify(plan, null, 2), {
      headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="parhaicircle-plan-${plan.id}.json"` },
    });
  }
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [["date", "weekday", "type", "topic", "subject", "minutes", "pass"]];
  for (const day of plan.result.days) {
    if (!day.blocks.length) rows.push([day.date, day.weekday, day.type, "", "", 0, ""]);
    for (const b of day.blocks) rows.push([day.date, day.weekday, day.type, b.topic, b.subject, b.minutes, b.pass]);
  }
  return new Response(rows.map((r) => r.map(esc).join(",")).join("\n"), {
    headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="parhaicircle-plan-${plan.id}.csv"` },
  });
}
