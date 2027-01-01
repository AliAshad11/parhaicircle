import AdminPanel from "@/components/AdminPanel";
export const metadata = {
  title: "Platform Admin",
  description: "ParhaiCircle platform admin overview: users, circles, messages, payment events and email log.",
  robots: { index: false, follow: false },
};
export default function AdminPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">Admin</p>
      <h1>Platform overview</h1>
      <AdminPanel />
    </div></section>
  );
}
