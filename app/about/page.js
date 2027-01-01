import Link from "next/link";
export const metadata = {
  title: "About ParhaiCircle",
  description: "ParhaiCircle is a study group organiser built by Ali Ashhad, a full-stack and AI engineer, to help students form study circles, plan group sessions and follow a smart day-by-day exam revision plan.",
  alternates: { canonical: "/about" },
};
export default function AboutPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">About</p>
      <h1>“Parhai” means study. Circles make it stick.</h1>
      <p>
        Every student knows the pattern: a group chat full of “we should study together”, one good session,
        then silence until the night before the exam. ParhaiCircle exists to break that pattern with the
        smallest possible structure — a circle, a schedule, shared goals, and a plan that respects how
        revision actually works: hardest, weakest topics first, repeated over time, with rest built in.
      </p>
      <p>
        ParhaiCircle is built and maintained by <strong>Ali Ashhad</strong>, a full-stack and AI engineer
        (<a href="https://github.com/AliAshad11">github.com/AliAshad11</a>). The study-plan generator uses
        transparent scheduling logic — difficulty × (6 − confidence) weighting, spaced revision passes,
        weekly mock tests and a buffer day — rather than pretending to be a magic AI tutor. What it flags
        as at-risk, and why, is always shown in plain language.
      </p>
      <p>
        The project is open source under the MIT licence, and contributions are welcome. If ParhaiCircle
        helps your circle walk into an exam calmer and better prepared, it has done its job.
      </p>
      <p style={{ marginTop: 24 }}>
        <Link href="/signup" className="btn amber">Create your free circle</Link>{" "}
        <Link href="/contact" className="btn ghost">Contact us</Link>
      </p>
    </div></section>
  );
}
