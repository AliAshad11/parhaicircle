import Link from "next/link";
export const metadata = {
  title: "Exam Revision Timetable Generator — Build a Plan That Weights Your Weakest Topics",
  description: "Learn how to build an exam revision timetable: rate topics by difficulty and confidence, weight your minutes, space revision passes, add mock tests and a buffer day — then generate it automatically with ParhaiCircle.",
  alternates: { canonical: "/blog/exam-revision-timetable-generator" },
};
export default function PostPage() {
  return (
    <section className="block"><div className="wrap" style={{ maxWidth: 760 }}>
      <p className="eyebrow">Guide</p>
      <h1>How to build an exam revision timetable that actually works</h1>
      <p>
        Most revision timetables fail for the same reason: they give every topic equal time. An hour on a topic
        you already know feels productive, but it does almost nothing for your grade. A good exam revision
        timetable does the opposite — it spends your limited days where they change the outcome.
      </p>
      <h2>Step 1: Rate every topic honestly</h2>
      <p>
        List your topics and score each one twice: <strong>difficulty</strong> (1 = easy, 5 = hardest) and your
        <strong> confidence</strong> today (1 = lost, 5 = could teach it). Be honest; the plan is only as good as
        these two numbers.
      </p>
      <h2>Step 2: Weight your minutes</h2>
      <p>
        Multiply difficulty by (6 − confidence). Genetics at difficulty 5, confidence 1 scores 25. Ecology at
        difficulty 2, confidence 4 scores 4. Genetics deserves roughly six times the minutes of ecology — that
        single calculation is the difference between a timetable and a wish list. ParhaiCircle's generator does
        this weighting for every topic and shows you the numbers.
      </p>
      <h2>Step 3: Space the revision passes</h2>
      <p>
        One long session per topic is cramming with extra steps. Memory research is consistent: several shorter
        passes spread across days beat one marathon. Schedule a first “learn” pass early, then revision passes
        that return to the topic across the following days and weeks. Mix two topics per day so each day has
        variety without losing focus.
      </p>
      <h2>Step 4: Add mock tests and a rest day</h2>
      <p>
        Once a week, replace normal study with a timed mock test under exam conditions, then review the two
        weakest topics the test exposed. And protect one rest day a week — tired revision is low-quality
        revision, and burnout in week two helps nobody.
      </p>
      <h2>Step 5: Protect the buffer day</h2>
      <p>
        The day before the exam is not for learning new material. Skim your weakest topics lightly, prepare
        your exam kit, and sleep early. A plan that ends in a panic the night before has failed at its job.
      </p>
      <h2>Generate yours in a minute</h2>
      <p>
        ParhaiCircle turns these five steps into a day-by-day plan: enter your exam date, daily hours, rest day
        and topics, and it produces the weighted schedule with revision passes, mock tests and the buffer day
        built in. Share it with your study circle so everyone revises the same plan together.
      </p>
      <p style={{ marginTop: 24 }}>
        <Link href="/signup" className="btn amber">Generate my study plan</Link>{" "}
        <Link href="/blog/how-to-run-a-study-group" className="btn ghost">Next: run a study group that shows up</Link>
      </p>
    </div></section>
  );
}
