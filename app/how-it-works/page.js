import Link from "next/link";
export const metadata = {
  title: "How It Works — From Invite Code to Exam-Day Plan",
  description: "How ParhaiCircle works: create a study circle, invite friends with a code, schedule group study sessions, set shared revision goals, and generate a smart day-by-day exam study plan.",
  alternates: { canonical: "/how-it-works" },
};
export default function HowItWorksPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">How it works</p>
      <h1>Five steps from group chat to exam-ready</h1>

      <h2>1. Create your circle</h2>
      <p>Sign up free and create a circle for your subject — “Biology Revision Circle”, “Calculus Crew”, whatever your group calls itself. ParhaiCircle gives you a 6-character invite code.</p>

      <h2>2. Invite your friends</h2>
      <p>Share the code in your existing group chat. Friends sign up, enter the code, and they are in. The organiser can remove members, and on Circle Plus can promote a tutor to mentor.</p>

      <h2>3. Schedule sessions and collect RSVPs</h2>
      <p>Add a session with a title, topic, time, and a location or online link. Members RSVP yes or no, so nobody travels to the library for a session that fell apart. After the session, the organiser or mentor marks attendance — streaks and attendance rates update automatically.</p>

      <h2>4. Set shared goals and check in</h2>
      <p>Turn revision into shared numbers: “200 genetics questions by next Friday”. After each study block, anyone checks in what they finished. The progress bar belongs to the whole circle, which makes it much harder to quietly do nothing.</p>

      <h2>5. Generate your exam study plan</h2>
      <div className="example">
        <h3>Worked example</h3>
        <p>
          Ayesha's biology exam is in <strong>21 days</strong>. She can study <strong>3 hours a day</strong> and wants
          <strong> Sundays off</strong>. Her topics: Genetics (difficulty 5, confidence 1), Cell biology (4, 2) and
          Ecology (2, 4). ParhaiCircle weights them 25 : 16 : 4, so of roughly 45 planned study hours, genetics gets
          about half. Each study day mixes two topics in focused blocks, revision passes repeat across the weeks,
          a timed mock test lands every seventh study day, and the day before the exam is a light buffer —
          skim the weakest topics, prepare the exam kit, sleep early.
        </p>
      </div>
      <p>
        While the plan runs, ParhaiCircle watches goal check-ins and attendance. If a topic's goal falls behind
        pace or its sessions keep being missed, it is flagged <strong>at-risk</strong> on the dashboard with the
        reason — early enough to do something about it.
      </p>

      <p style={{ marginTop: 24 }}>
        <Link href="/signup" className="btn amber">Create your free circle</Link>{" "}
        <Link href="/blog/exam-revision-timetable-generator" className="btn ghost">Read the revision timetable guide</Link>
      </p>
    </div></section>
  );
}
