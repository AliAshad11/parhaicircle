import Link from "next/link";
import PricingPlans from "@/components/PricingPlans";
import PaddleInit from "@/components/PaddleInit";
export const metadata = {
  title: "Pricing — Free, Pro $4 and Circle Plus $9",
  description: "ParhaiCircle pricing: Free $0 for one study circle up to 8 members, Pro $4/month for unlimited circles and advanced study plans, Circle Plus $9/month with mentor role and exports. Checkout by Paddle.",
  alternates: { canonical: "/pricing" },
};
export default function PricingPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">Pricing</p>
      <h1>Simple pricing for students</h1>
      <p className="muted" style={{ maxWidth: "68ch" }}>
        Start free with one circle. Upgrade when you need more circles, bigger groups or advanced plans.
        Paid plans renew automatically each month until you cancel from Settings — no lock-in, and a
        14-day goodwill refund on your first payment (see the <Link href="/refund-policy">refund policy</Link>).
      </p>
      <PaddleInit />
      <PricingPlans />
      <h2>How payment works</h2>
      <p>
        Subscriptions are processed by <strong>Paddle</strong>, our merchant of record. You check out on Paddle's
        hosted page; Paddle handles the payment, receipts and taxes, and your plan activates automatically once
        Paddle confirms. ParhaiCircle never sees or stores your card or bank details.
      </p>
      <p>Questions about plans? <Link href="/contact">Contact us</Link> or read the <Link href="/faq">FAQ</Link>.</p>
    </div></section>
  );
}
