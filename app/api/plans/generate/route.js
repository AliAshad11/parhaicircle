import { mutate, id, circleMember } from "@/lib/db";
import { json, fail, body, requireUser } from "@/lib/api";
import { validatePlanInput, hasErrors, clean } from "@/lib/validate";
import { generateStudyPlan } from "@/lib/smart";
import { planLimits } from "@/lib/plans";

// Generate (and save) a smart day-by-day study plan. Free plan: up to 6
// topics; Pro/Circle Plus: unlimited topics.
export async function POST(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = await body(req);
  const errors = validatePlanInput(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  const topicLimit = planLimits(auth.user.plan).planTopics;
  if (b.topics.length > topicLimit) {
    return fail(`Your Free plan generates plans for up to ${topicLimit} topics. Upgrade to Pro for unlimited topics.`, 403);
  }
  const input = {
    examDate: String(b.examDate).slice(0, 10),
    startDate: b.startDate ? String(b.startDate).slice(0, 10) : undefined,
    hoursPerDay: Number(b.hoursPerDay),
    restDay: b.restDay === "" || b.restDay == null ? null : Number(b.restDay),
    topics: b.topics.map((t) => ({
      name: clean(t.name, 80), subject: clean(t.subject, 60),
      difficulty: Number(t.difficulty), confidence: Number(t.confidence),
    })),
  };
  let result;
  try { result = generateStudyPlan(input); }
  catch (e) { return fail(e.message, 422); }
  try {
    const plan = await mutate((db) => {
      let circleId = null;
      if (b.circleId) {
        const circle = db.circles.find((c) => c.id === b.circleId);
        if (!circle || !circleMember(circle, auth.user.id)) throw Object.assign(new Error("You are not a member of that circle."), { status: 403 });
        circleId = circle.id;
      }
      const plan = {
        id: id("plan"), userId: auth.user.id, circleId,
        title: clean(b.title, 120) || `Exam plan for ${input.examDate}`,
        input, result, createdAt: new Date().toISOString(),
      };
      db.plans.unshift(plan);
      db.plans = db.plans.slice(0, 500);
      return plan;
    });
    return json({ plan }, 201);
  } catch (e) { return fail(e.message, e.status || 500); }
}
