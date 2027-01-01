import { json, fail, requireUser } from "@/lib/api";
import { paddleConfigured, cancelSubscription, PaddleError } from "@/lib/paddle";

// Schedules cancellation at the end of the billing period via Paddle.
// The account returns to Free when Paddle sends subscription.canceled.
export async function POST(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  if (!paddleConfigured() || !auth.user.paddleSubscriptionId) {
    return json({ configured: paddleConfigured(), error: "Subscription cancellation is being set up — contact us to cancel." }, 503);
  }
  try {
    const result = await cancelSubscription({ subscriptionId: auth.user.paddleSubscriptionId });
    return json({ ok: true, ...result, message: "Cancellation scheduled — your plan stays active until the end of the paid period." });
  } catch (e) {
    if (e instanceof PaddleError) return json({ configured: e.code !== "not_configured", error: e.message }, e.status);
    return fail("Could not cancel right now. Please try again.", 502);
  }
}
