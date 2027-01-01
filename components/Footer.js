import Link from "next/link";
import Logo from "./Logo";
import { PURPOSE } from "./siteData";

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div className="cols">
          <div>
            <Link href="/" className="logo" aria-label="ParhaiCircle home">
              <Logo size={36} />
              <span>Parhai<span className="accent">Circle</span></span>
            </Link>
            <p>{PURPOSE}</p>
          </div>
          <nav aria-label="Product">
            <h3 style={{ color: "#fff" }}>Product</h3>
            <ul>
              <li><Link href="/features">Features</Link></li>
              <li><Link href="/how-it-works">How it works</Link></li>
              <li><Link href="/pricing">Pricing</Link></li>
              <li><Link href="/signup">Sign up free</Link></li>
              <li><Link href="/login">Log in</Link></li>
            </ul>
          </nav>
          <nav aria-label="Guides">
            <h3 style={{ color: "#fff" }}>Guides</h3>
            <ul>
              <li><Link href="/blog">All guides</Link></li>
              <li><Link href="/blog/exam-revision-timetable-generator">Exam revision timetable</Link></li>
              <li><Link href="/blog/how-to-run-a-study-group">Running a study group</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
            </ul>
          </nav>
          <nav aria-label="Company">
            <h3 style={{ color: "#fff" }}>Company</h3>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/privacy">Privacy policy</Link></li>
              <li><Link href="/terms">Terms of service</Link></li>
              <li><Link href="/refund-policy">Refund policy</Link></li>
            </ul>
          </nav>
        </div>
        <p style={{ marginTop: 28, fontSize: ".9rem" }}>
          Built by <a href="https://github.com/AliAshad11">Ali Ashhad</a> — full-stack and AI engineer.
          Payments by Paddle (merchant of record); ParhaiCircle never stores card or bank details.
        </p>
      </div>
    </footer>
  );
}
