"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { useAuth } from "./AuthProvider";

const LINKS = [
  ["/features", "Features"],
  ["/how-it-works", "How it works"],
  ["/pricing", "Pricing"],
  ["/blog", "Guides"],
  ["/faq", "FAQ"],
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPlatformAdmin, refresh } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refresh();
    router.push("/");
    router.refresh();
  }
  return (
    <header className="site">
      <div className="wrap bar">
        <Link href="/" className="logo" aria-label="ParhaiCircle home">
          <Logo size={40} />
          <span>Parhai<span className="accent">Circle</span></span>
        </Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <nav className={`main${open ? " open" : ""}`} id="main-nav" aria-label="Main navigation">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={pathname === href ? "active" : ""}>{label}</Link>
          ))}
          {user ? (
            <>
              <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}>Dashboard</Link>
              {isPlatformAdmin && <Link href="/admin" className={pathname === "/admin" ? "active" : ""}>Admin</Link>}
              <Link href="/settings" className={pathname === "/settings" ? "active" : ""}>Settings</Link>
              <button type="button" className="btn amber small" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className={pathname === "/login" ? "active" : ""}>Log in</Link>
              <Link href="/signup" className="btn amber small">Sign up free</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
