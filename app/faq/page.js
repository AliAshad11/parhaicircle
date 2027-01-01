import Link from "next/link";
import { FAQS } from "@/components/siteData";
export const metadata = {
  title: "FAQ — Study Circles, Study Plans and Pricing",
  description: "Answers about ParhaiCircle: how study circles and invite codes work, how the smart study-plan generator weights topics, at-risk topics, roles, pricing, Paddle payments, cancellations and refunds.",
  alternates: { canonical: "/faq" },
};
export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question", name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <section className="block"><div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="eyebrow">FAQ</p>
      <h1>Frequently asked questions</h1>
      {FAQS.map((f) => (
        <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>
      ))}
      <p style={{ marginTop: 20 }}>Still stuck? <Link href="/contact">Contact us</Link> — we reply by email.</p>
    </div></section>
  );
}
