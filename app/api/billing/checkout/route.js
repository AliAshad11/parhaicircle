import { json, fail, body, requireUser } from "@/lib/api";
import { paddleConfigured, createCheckout, PaddleError } from "@/lib/paddle";
import { PAID_PLAN_IDS } from "@/lib/plans";

// Starts a Paddle hosted-checkout subscription. Returns { url }; the plan
// activates only via the signature-verified Paddle webhook.
export async function POST(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = await body(req);
  if (!PAID_PLAN_IDS.includes(b.plan)) return fail("Choose a paid plan to subscribe.", 422);
  if (!paddleConfigured()) {
    return json({ configured: false, error: "Checkout is being set up — contact us to subscribe." }, 503);
  }
  try {
    const { url, transactionId } = await createCheckout({ user: auth.user, plan: b.plan });
    return json({ configured: true, url, transactionId, clientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || null });
  } catch (e) {
    if (e instanceof PaddleError) return json({ configured: e.code !== "not_configured", error: e.message }, e.status);
    return fail("Could not start checkout. Please try again.", 502);
  }
}
