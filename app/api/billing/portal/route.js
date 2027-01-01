import { json, fail, requireUser } from "@/lib/api";
import { paddleConfigured, createPortalSession, PaddleError } from "@/lib/paddle";
export async function POST(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  if (!paddleConfigured() || !auth.user.paddleCustomerId) {
    return json({ configured: paddleConfigured(), error: "Subscription management is being set up — contact us to manage your subscription." }, 503);
  }
  try {
    const { url } = await createPortalSession({ customerId: auth.user.paddleCustomerId, subscriptionId: auth.user.paddleSubscriptionId });
    return json({ configured: true, url });
  } catch (e) {
    if (e instanceof PaddleError) return json({ configured: true, error: e.message }, e.status);
    return fail("Could not open subscription management. Please try again.", 502);
  }
}
