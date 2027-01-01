import ForgotPasswordForm from "@/components/ForgotPasswordForm";
export const metadata = {
  title: "Forgot Password",
  description: "Request a ParhaiCircle password reset link by email.",
  robots: { index: false, follow: false },
};
export default function ForgotPasswordPage() {
  return (
    <section className="block"><div className="wrap" style={{ maxWidth: 520 }}>
      <p className="eyebrow">Password reset</p>
      <h1>Forgot your password?</h1>
      <p className="muted">Enter your account email and we will send a reset link that expires in 1 hour.</p>
      <div className="card"><ForgotPasswordForm /></div>
    </div></section>
  );
}
