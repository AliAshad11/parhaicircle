import Dashboard from "@/components/Dashboard";
export const metadata = {
  title: "Dashboard — My Circles, Sessions, Goals & Study Plan",
  description: "Your ParhaiCircle dashboard: study circles, upcoming group sessions, shared revision goals, attendance streaks, at-risk topics and your day-by-day exam study plan.",
  robots: { index: false, follow: false },
};
export default function DashboardPage() {
  return (
    <section className="block"><div className="wrap">
      <Dashboard />
    </div></section>
  );
}
