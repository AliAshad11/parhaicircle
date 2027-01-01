import { json, requireUser } from "@/lib/api";
import { paddleConfigured } from "@/lib/paddle";
import { PLANS } from "@/lib/plans";
import { isPlatformAdmin } from "@/lib/admin";
export async function GET(req) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return json({
    configured: paddleConfigured(),
    plan: auth.user.plan || "free",
    subscriptionStatus: auth.user.subscriptionStatus || null,
    cancelAtPeriodEnd: Boolean(auth.user.cancelAtPeriodEnd),
    hasPaddleSubscription: Boolean(auth.user.paddleSubscriptionId),
    hasPaddleCustomer: Boolean(auth.user.paddleCustomerId),
    isPlatformAdmin: isPlatformAdmin(auth.user),
    plans: PLANS,
  });
}
