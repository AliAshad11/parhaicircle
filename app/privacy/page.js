export const metadata = {
  title: "Privacy Policy",
  description: "ParhaiCircle privacy policy: what data we collect (account, circles, sessions, goals, study plans), how payments via Paddle and email via Resend work, and your rights.",
  alternates: { canonical: "/privacy" },
};
export default function PrivacyPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">Legal</p>
      <h1>Privacy policy</h1>
      <p className="muted">Last updated: 1 January 2027</p>
      <h2>What we collect</h2>
      <p>When you create an account we store your name, email address and a securely hashed password (we never store your plain password). When you use ParhaiCircle we store the circles you create or join, sessions, RSVPs, attendance marks, goals, check-ins and study plans you generate, plus messages you send through the contact form.</p>
      <h2>What we never collect</h2>
      <p>ParhaiCircle never collects or stores card details or bank details. Payments are processed by Paddle, our merchant of record, on Paddle's hosted checkout. We store only the subscription status and Paddle customer/subscription identifiers needed to run your plan.</p>
      <h2>How we use your data</h2>
      <p>Your data is used only to run ParhaiCircle: showing your circles and sessions to their members, generating study plans, sending account and billing emails (via Resend), and replying to contact messages. We do not sell your data or use it for advertising.</p>
      <h2>Who can see your data</h2>
      <p>Circle members can see the circle's members, sessions, goals and attendance. People outside your circle cannot. The platform admin can view account and usage data to operate and support the service.</p>
      <h2>Cookies</h2>
      <p>We use one essential, HTTP-only session cookie to keep you logged in. We do not use advertising or tracking cookies.</p>
      <h2>Demo data</h2>
      <p>The seeded demo circle contains fictional sample data. Please do not enter real personal information into demo accounts.</p>
      <h2>Your rights</h2>
      <p>You can update your name and password in Settings, leave circles at any time, and contact us to request a copy or deletion of your account data. If you delete your account, your circles, sessions, goals and plans are removed.</p>
      <h2>Contact</h2>
      <p>Questions about privacy: use the contact page and we will reply by email.</p>
    </div></section>
  );
}
