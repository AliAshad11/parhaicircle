import Link from "next/link";
export const metadata = {
  title: "Study Guides — Revision Timetables & Study Groups",
  description: "Practical guides from ParhaiCircle: how to build an exam revision timetable that weights your weakest topics, and how to run a study group that actually shows up.",
  alternates: { canonical: "/blog" },
};
const POSTS = [
  {
    href: "/blog/exam-revision-timetable-generator",
    title: "How to build an exam revision timetable that actually works",
    text: "Weight topics by difficulty and confidence, space your revision passes, schedule mock tests, and protect a buffer day. A step-by-step method — and the generator that does the maths for you.",
  },
  {
    href: "/blog/how-to-run-a-study-group",
    title: "How to run a study group that actually shows up",
    text: "Small circles, fixed sessions, RSVPs, shared goals and visible attendance: the simple structure that turns a group chat into a study group that survives until exam day.",
  },
];
export default function BlogPage() {
  return (
    <section className="block"><div className="wrap">
      <p className="eyebrow">Guides</p>
      <h1>Study smarter, together</h1>
      <div className="grid cols2">
        {POSTS.map((post) => (
          <article key={post.href} className="card">
            <h2 style={{ fontSize: "1.4rem", marginTop: 0 }}><Link href={post.href}>{post.title}</Link></h2>
            <p>{post.text}</p>
            <Link href={post.href} className="btn ghost small">Read the guide</Link>
          </article>
        ))}
      </div>
    </div></section>
  );
}
