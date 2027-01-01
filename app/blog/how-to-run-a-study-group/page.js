import Link from "next/link";
export const metadata = {
  title: "How to Run a Study Group That Actually Shows Up",
  description: "A practical guide to running a study group: keep circles small, fix session times, use RSVPs and attendance, set shared goals with check-ins, and watch for at-risk topics before the exam.",
  alternates: { canonical: "/blog/how-to-run-a-study-group" },
};
export default function PostPage() {
  return (
    <section className="block"><div className="wrap" style={{ maxWidth: 760 }}>
      <p className="eyebrow">Guide</p>
      <h1>How to run a study group that actually shows up</h1>
      <p>
        Study groups rarely fail because the material is hard. They fail because nobody knows when the next
        session is, half the group quietly stops coming, and “we should revise” never becomes a number anyone
        can check. A little structure fixes all three.
      </p>
      <h2>Keep the circle small</h2>
      <p>
        Four to eight people is the sweet spot. Small enough that absence is noticed, big enough that one person
        being ill does not cancel the session. If your class is bigger, split into subject circles rather than
        one giant group where nobody feels responsible.
      </p>
      <h2>Fix the rhythm, then collect RSVPs</h2>
      <p>
        Same days, same time, same place beats negotiating every session from scratch. Publish each session with
        its topic in advance and ask for a simple yes/no RSVP. Knowing three people are definitely coming is
        what gets the fourth person out of bed.
      </p>
      <h2>Make attendance visible</h2>
      <p>
        Mark who actually showed up. It feels formal for exactly one session; after that, attendance rates and
        streaks become friendly competition. Nobody wants to be the reason the circle's streak broke — and the
        organiser can see who is drifting while there is still time to help.
      </p>
      <h2>Set shared goals with numbers</h2>
      <p>
        “Revise genetics” cannot be finished. “200 genetics practice questions by Friday” can. Shared goals with
        check-ins turn effort into a progress bar the whole circle owns, and they expose trouble early: a goal
        at 20% with 80% of the time gone is a topic that needs a rescue session, not more optimism.
      </p>
      <h2>Watch for at-risk topics</h2>
      <p>
        Combine the signals: goals behind pace, no recent check-ins, sessions on a topic repeatedly missed.
        ParhaiCircle flags these as at-risk topics automatically, with the reason in plain language, so your
        circle can schedule a catch-up session instead of discovering the gap in the exam hall.
      </p>
      <h2>Give the group one shared plan</h2>
      <p>
        Finally, generate one day-by-day study plan for the exam and follow it together. When everyone revises
        the same topics in the same week, sessions have a natural agenda and members can teach each other —
        which is where group study beats solo study.
      </p>
      <p style={{ marginTop: 24 }}>
        <Link href="/signup" className="btn amber">Start your study circle free</Link>{" "}
        <Link href="/blog/exam-revision-timetable-generator" className="btn ghost">Next: build your revision timetable</Link>
      </p>
    </div></section>
  );
}
