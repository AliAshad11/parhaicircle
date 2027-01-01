import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthProvider from "@/components/AuthProvider";
import ScrollToTop from "@/components/ScrollToTop";
import { PURPOSE } from "@/components/siteData";

const site = "https://parhaicircle.vercel.app";
export const metadata = {
  metadataBase: new URL(site),
  title: { default: "ParhaiCircle — Study Circles, Group Sessions & Smart Exam Study Plans", template: "%s · ParhaiCircle" },
  description: PURPOSE,
  keywords: ["study group organiser app", "exam revision timetable generator", "group study session planner", "AI study plan generator for students", "study circle app", "revision goals tracker"],
  authors: [{ name: "Ali Ashhad", url: "https://github.com/AliAshad11" }],
  creator: "Ali Ashhad",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: site, siteName: "ParhaiCircle",
    title: "ParhaiCircle — Study Circles, Group Sessions & Smart Exam Study Plans",
    description: PURPOSE,
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "ParhaiCircle — an open book inside a circle of dots" }],
  },
  twitter: { card: "summary_large_image", title: "ParhaiCircle — Study Together, Revise Smarter", description: PURPOSE, images: ["/og-image.svg"] },
  robots: { index: true, follow: true },
};
export const viewport = { themeColor: "#23215e", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "ParhaiCircle",
  url: site,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  description: PURPOSE,
  author: { "@type": "Person", name: "Ali Ashhad", url: "https://github.com/AliAshad11" },
  offers: [
    { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
    { "@type": "Offer", name: "Pro", price: "4", priceCurrency: "USD" },
    { "@type": "Offer", name: "Circle Plus", price: "9", priceCurrency: "USD" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to main content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <AuthProvider>
          <ScrollToTop />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
