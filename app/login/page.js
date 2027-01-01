import AuthForm from "@/components/AuthForm";
export const metadata = {
  title: "Log In to ParhaiCircle",
  description: "Log in to your ParhaiCircle dashboard to see your study circles, upcoming group sessions, shared goals and exam study plan. Demo accounts are listed for evaluation.",
  alternates: { canonical: "/login" },
};
export default function LoginPage() {
  return (
    <section className="block"><div className="wrap" style={{ maxWidth: 520 }}>
      <p className="eyebrow">Log in</p>
      <h1>Welcome back</h1>
      <div className="card"><AuthForm mode="login" /></div>
      <div className="notice info" style={{ marginTop: 18 }}>
        <strong>Try the demo first:</strong> log in as <strong>ayesha@parhaicircle.demo</strong> with password
        <strong> Demo1234!</strong> to explore the seeded Biology Revision Circle (invite code STUDY7),
        its sessions, goals and generated study plan. Please do not enter real personal data in the demo.
      </div>
    </div></section>
  );
}
