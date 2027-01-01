import Link from "next/link";
import { FAQS } from "@/components/siteData";

export const metadata = {
  title: "ParhaiCircle — Study Group Organiser & Exam Revision Timetable Generator",
  description: "ParhaiCircle is a study group organiser app: form small study circles, plan group study sessions, track shared revision goals and attendance, and generate a smart day-by-day exam study plan.",
  alternates: { canonical: "/" },
};

const FEATURES = [
  ["Study circles with invite codes", "Create a circle for your subject and invite friends with a 6-character code. Organiser, mentor and member roles keep everyone in the right lane."],
  ["Group study session planner", "Schedule sessions with date, time, topic and a location or online link. Members RSVP yes or no, and attendance is marked after each session."],
  ["Shared revision goals", "Set goals like “200 genetics questions” and check in as you go. The whole circle sees one progress bar moving together."],
  ["Smart study-plan generator", "Enter your exam date and topics; ParhaiCircle weights hard, low-confidence topics heaviest and builds a day-by-day plan with revision passes, mock tests and a buffer day."],
  ["Attendance and streaks", "See who actually shows up. Attendance rates and session streaks make consistency visible — and a little bit competitive."],
  ["At-risk topic warnings", "Goals falling behind pace and topics with missed sessions are flagged early, with the reason shown, so your circle can fix them before the exam."],
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap fade-in">
          <p className="eyebrow">Study group organiser app</p>
          <h1>Study together. Revise with a plan.</h1>
          <p className="lead">
            ParhaiCircle helps students form small study circles, schedule group study sessions,
            set shared revision goals, track attendance and streaks, and generate a smart
            day-by-day study plan before an exam.
          </p>
          <p className="lead" style={{ fontSize: "1rem" }}>
            For school, college and university students who already study with friends —
            but whose sessions keep falling apart in a group chat.
          </p>
          <div className="cta">
            <Link href="/signup" className="btn amber">Create your free circle</Link>
            <Link href="/how-it-works" className="btn ghost" style={{ color: "#fff", borderColor: "#fff" }}>See how it works</Link>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <p className="eyebrow">How it works</p>
          <h2>From group chat chaos to a circle with a plan</h2>
          <div className="example">
            <h3>Ayesha's circle: 4 friends, biology exam in 21 days</h3>
            <p>
              Ayesha creates the <strong>Biology Revision Circle</strong> and shares invite code <strong>STUDY7</strong> with
              Bilal, Maryam and Usman. She schedules a 90-minute session — “Genetics problems practice”, library table 4 —
              and everyone RSVPs. The circle sets a shared goal: <em>200 genetics practice questions</em>.
            </p>
            <p>
              Then Ayesha opens the study-plan generator: exam in 21 days, 3 hours a day, Sundays off.
              Genetics is difficulty 5, confidence 1, so it gets the most minutes; ecology (difficulty 2, confidence 4)
              gets the least. The plan spreads revision passes across the three weeks, adds a mock test each week,
              and keeps the day before the exam light. When Usman misses two genetics sessions and the goal falls
              behind pace, ParhaiCircle flags <strong>Genetics as at-risk</strong> — while there is still time to fix it.
            </p>
          </div>
          <div className="grid cols3" style={{ marginTop: 24 }}>
            <div className="card"><h3>1. Form your circle</h3><p>Sign up free, create a circle for your subject, and share the invite code. Friends join in seconds — no app to install.</p></div>
            <div className="card"><h3>2. Meet and track</h3><p>Schedule group study sessions, collect RSVPs, mark attendance and check in on shared revision goals after every session.</p></div>
            <div className="card"><h3>3. Follow the plan</h3><p>Generate a day-by-day exam revision timetable weighted to your weakest topics, with mock tests and a buffer day built in.</p></div>
          </div>
        </div>
      </section>

      <section className="block" style={{ background: "#fff" }}>
        <div className="wrap">
          <p className="eyebrow">Features</p>
          <h2>Everything a study group needs, nothing it doesn't</h2>
          <div className="grid cols3">
            {FEATURES.map(([title, text]) => (
              <article key={title} className="card"><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
          <p style={{ marginTop: 20 }}><Link href="/features" className="btn ghost">Explore all features</Link></p>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <p className="eyebrow">Pricing</p>
          <h2>Free for one circle. Pro when you outgrow it.</h2>
          <div className="grid cols3">
            <div className="card"><h3>Free — $0</h3><p>1 circle, up to 8 members, sessions, goals and the basic study-plan generator.</p></div>
            <div className="card"><h3>Pro — $4/month</h3><p>Unlimited circles, advanced study plans with unlimited topics, and attendance analytics.</p></div>
            <div className="card"><h3>Circle Plus — $9/month</h3><p>Up to 200 members, mentor role for tutors, and study-plan exports.</p></div>
          </div>
          <p style={{ marginTop: 20 }}><Link href="/pricing" className="btn amber">See full pricing</Link></p>
        </div>
      </section>

      <section className="block" style={{ background: "#fff" }}>
        <div className="wrap">
          <p className="eyebrow">FAQ</p>
          <h2>Common questions</h2>
          {FAQS.slice(0, 4).map((f) => (
            <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
          <p style={{ marginTop: 16 }}><Link href="/faq">Read all FAQs</Link> · <Link href="/blog">Read our study guides</Link></p>
        </div>
      </section>
    </>
  );
}
