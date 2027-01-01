import SettingsPanel from "@/components/SettingsPanel";
export const metadata = {
  title: "Settings — Profile, Plan & Subscription",
  description: "Manage your ParhaiCircle profile, password, plan and Paddle subscription, including cancellation.",
  robots: { index: false, follow: false },
};
export default function SettingsPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">Settings</p>
      <h1>Your settings</h1>
      <SettingsPanel />
    </div></section>
  );
}
