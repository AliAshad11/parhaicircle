import { Suspense } from "react";
import ResetPasswordForm from "@/components/ResetPasswordForm";
export const metadata = {
  title: "Reset Password",
  description: "Set a new ParhaiCircle password using your emailed reset link.",
  robots: { index: false, follow: false },
};
export default function ResetPasswordPage() {
  return (
    <section className="block"><div className="wrap" style={{ maxWidth: 520 }}>
      <p className="eyebrow">Password reset</p>
      <h1>Set a new password</h1>
      <div className="card">
        <Suspense fallback={<p className="muted">Loading…</p>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div></section>
  );
}
