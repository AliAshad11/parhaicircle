import Link from "next/link";
export const metadata = {
  title: "Features — Study Circles, Sessions, Goals & Smart Study Plans",
  description: "ParhaiCircle features: study circles with invite codes, a group study session planner with RSVP and attendance, shared revision goals, streaks, at-risk topic detection and a smart exam study-plan generator.",
  alternates: { canonical: "/features" },
};
const SECTIONS = [
  ["Study circles and roles", "Create a circle for any subject and invite friends with a 6-character code — no email invitations to chase. The organiser manages members; on Circle Plus a tutor or teacher can be promoted to mentor and mark attendance. Members can schedule sessions, create goals and check in."],
  ["Group study session planner", "Every session has a title, topic, date and time, duration, and a location or online meeting link. Members RSVP yes or no so the organiser knows who is coming, and attendance is marked afterwards. Upcoming sessions appear on everyone's dashboard."],
  ["Shared revision goals with check-ins", "Goals turn “we should revise genetics” into a number: 200 practice questions, 20 diagrams from memory, 6 past papers. Anyone in the circle can check in progress, and one shared progress bar shows the whole circle moving."],
  ["Smart study-plan generator", "Our exam revision timetable generator takes your exam date, daily hours, an optional rest day and your topics rated by difficulty (1–5) and confidence (1–5). Minutes are weighted by difficulty × (6 − confidence), revision passes are spread across the days, mock-test days are inserted weekly, and the day before the exam stays light. It is transparent scheduling logic — we show you the weights, not a black box."],
  ["Attendance, streaks and analytics", "ParhaiCircle tracks each member's attendance rate and current session streak. Pro adds circle-level analytics so organisers can see who is drifting before it becomes a problem."],
  ["At-risk topic detection", "The system watches goal pace and session attendance. Overdue goals, goals with no recent check-ins, and topics whose sessions keep being missed are flagged at-risk with plain-language reasons."],
  ["Notifications and email", "Members are notified in the dashboard when sessions are scheduled or they join a circle. Account, password-reset, contact and payment emails are sent through Resend with branded templates."],
  ["Honest pricing and payments", "Free covers one circle of up to 8 members. Pro ($4/month) and Circle Plus ($9/month) are billed through Paddle's hosted checkout — ParhaiCircle never collects or stores card or bank details, and plans unlock only after Paddle confirms payment."],
];
export default function FeaturesPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">Features</p>
      <h1>Built for real study groups</h1>
      <p className="muted" style={{ maxWidth: "68ch" }}>
        ParhaiCircle replaces the messy group chat with one calm place for your circle's sessions,
        goals and exam plan. Here is everything it does.
      </p>
      <div className="grid cols2">
        {SECTIONS.map(([title, text]) => (
          <article key={title} className="card"><h2 style={{ fontSize: "1.3rem", marginTop: 0 }}>{title}</h2><p>{text}</p></article>
        ))}
      </div>
      <p style={{ marginTop: 24 }}>
        <Link href="/signup" className="btn amber">Start free</Link>{" "}
        <Link href="/how-it-works" className="btn ghost">See how it works</Link>
      </p>
    </div></section>
  );
}
