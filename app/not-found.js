import Link from "next/link";
export const metadata = { title: "Page not found", description: "This ParhaiCircle page does not exist. Head back to your study circle." };
export default function NotFound() {
  return (
    <section className="block">
      <div className="wrap" style={{ textAlign: "center", padding: "48px 20px" }}>
        <p className="eyebrow">404</p>
        <h1>This page slipped out of the circle</h1>
        <p className="muted">The page you are looking for does not exist or has moved.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link href="/" className="btn amber">Go home</Link>
          <Link href="/dashboard" className="btn ghost">Open dashboard</Link>
        </div>
      </div>
    </section>
  );
}
