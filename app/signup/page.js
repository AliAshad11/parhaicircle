import AuthForm from "@/components/AuthForm";
export const metadata = {
  title: "Sign Up Free — Create Your Study Circle",
  description: "Create a free ParhaiCircle account, form a study circle, invite friends with a code, and generate your first smart exam study plan.",
  alternates: { canonical: "/signup" },
};
export default function SignupPage() {
  return (
    <section className="block"><div className="wrap" style={{ maxWidth: 520 }}>
      <p className="eyebrow">Sign up</p>
      <h1>Create your free account</h1>
      <p className="muted">One circle, up to 8 members, sessions, goals and a study-plan generator — free. No card required.</p>
      <div className="card"><AuthForm mode="signup" /></div>
    </div></section>
  );
}
