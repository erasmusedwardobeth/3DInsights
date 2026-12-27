"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, UserRound } from "lucide-react";
import Logo from "./Logo";

const links = [
  { href: "/models", label: "Explore" },
  { href: "/courses", label: "Learn" },
  { href: "/dashboard", label: "Workspace" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const renderLinks = (mobile = false) =>
    links.map(({ href, label }) => {
      const active = isActive(href);
      return (
        <Link
          key={href}
          href={href}
          className={`site-nav-link${active ? " is-active" : ""}`}
          aria-current={active ? "page" : undefined}
          onClick={mobile ? () => setOpen(false) : undefined}
        >
          {label}
        </Link>
      );
    });

  return (
    <>
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/" className="site-brand" aria-label="3DInsights home">
          <Logo />
        </Link>

        <div className="site-nav-links hidden items-center md:flex">
          {renderLinks()}
        </div>

        <div className="site-nav-actions hidden items-center md:flex">
          <Link href="/login" className="site-login">Log in</Link>
          <Link href="/register" className="site-cta">Get started</Link>
        </div>

        <button
          type="button"
          className="nav-menu-button md:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      {open && (
        <>
          <button
            className="mobile-nav-backdrop md:hidden"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
          />
          <div id="mobile-navigation" className="mobile-nav-panel md:hidden">
            <div className="mobile-nav-links">{renderLinks(true)}</div>
            <div className="mobile-nav-actions">
              <Link href="/login" onClick={() => setOpen(false)} className="site-login">Log in</Link>
              <Link href="/register" onClick={() => setOpen(false)} className="site-cta">
                <UserRound size={16} aria-hidden="true" /> Get started
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
