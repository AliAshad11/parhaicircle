import ContactForm from "@/components/ContactForm";
export const metadata = {
  title: "Contact ParhaiCircle",
  description: "Contact the ParhaiCircle team about study circles, study plans, billing or anything else. We reply by email.",
  alternates: { canonical: "/contact" },
};
export default function ContactPage() {
  return (
    <section className="block"><div className="wrap" style={{ maxWidth: 640 }}>
      <p className="eyebrow">Contact</p>
      <h1>Talk to us</h1>
      <p className="muted">
        Questions about circles, study plans, Pro/Circle Plus billing, or a feature your study group needs?
        Send a message and we will reply by email. You will also get an acknowledgement email so you know it arrived.
      </p>
      <ContactForm />
    </div></section>
  );
}
