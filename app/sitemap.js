export const dynamic = "force-static";
export default function sitemap() {
  const base = "https://parhaicircle.vercel.app";
  const pages = [
    ["", 1],
    ["/how-it-works", 0.9],
    ["/features", 0.9],
    ["/pricing", 0.9],
    ["/faq", 0.8],
    ["/about", 0.6],
    ["/contact", 0.6],
    ["/login", 0.5],
    ["/signup", 0.7],
    ["/blog", 0.7],
    ["/blog/exam-revision-timetable-generator", 0.7],
    ["/blog/how-to-run-a-study-group", 0.7],
    ["/privacy", 0.4],
    ["/terms", 0.4],
    ["/refund-policy", 0.4],
  ];
  return pages.map(([p, priority]) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority,
  }));
}
