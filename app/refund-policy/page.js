export const metadata = {
  title: "Refund Policy",
  description: "ParhaiCircle refund policy: 14-day goodwill refund on your first Pro or Circle Plus subscription payment, how to cancel, and how Paddle processes refunds.",
  alternates: { canonical: "/refund-policy" },
};
export default function RefundPolicyPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">Legal</p>
      <h1>Refund policy</h1>
      <p className="muted">Last updated: 1 January 2027</p>
      <h2>14-day goodwill refund</h2>
      <p>If ParhaiCircle Pro or Circle Plus is not right for your study circle, contact us within 14 days of your first subscription payment and we will refund that payment in full — no hard feelings and no exit interview.</p>
      <h2>Cancelling</h2>
      <p>You can cancel anytime from Settings. Cancellation takes effect at the end of the current paid month; you keep your paid features until then, and your account then returns to the Free plan. Your circles, sessions, goals and study plans remain saved.</p>
      <h2>Renewals</h2>
      <p>Subscriptions renew automatically each month. If a renewal payment goes through and you meant to cancel, contact us within 14 days of that renewal and we will refund it and cancel the subscription.</p>
      <h2>How refunds are paid</h2>
      <p>Refunds are processed by Paddle, our merchant of record, back to your original payment method. Paddle may take several business days to return funds depending on your bank. ParhaiCircle never handles your card or bank details directly.</p>
      <h2>How to request a refund</h2>
      <p>Use the contact page with the email address on your account and tell us you would like a refund. We will confirm by email once Paddle has processed it.</p>
    </div></section>
  );
}
