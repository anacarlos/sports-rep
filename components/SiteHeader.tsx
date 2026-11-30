"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/catalog";
import { useShop } from "./ShopProvider";

const NAV = [
  { href: "/products", label: "Collection" },
  { href: "/events", label: "Events" },
  { href: "/training", label: "Training" },
  { href: "/insights", label: "Insights" },
];

export function SearchIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { bagCount, openBag } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [menuOpen]);

  const active = (href: string) => pathname.startsWith(href);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="wordmark" aria-label={`${SITE.name}, home`}>{SITE.wordmark}</Link>
        <nav className="main-nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link href="/search" className="icon-circle" aria-label="Search"><SearchIcon /></Link>
          <button type="button" className="bag-btn" onClick={openBag} aria-label={`Bag, ${bagCount} item${bagCount === 1 ? "" : "s"}`}>
            Bag<span className="bag-count" aria-hidden="true">{bagCount}</span>
          </button>
          <button type="button" className="icon-circle menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
            <span /><span />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="menu-sheet" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="menu-sheet-top">
            <span className="wordmark">{SITE.wordmark}</span>
            <button ref={closeRef} type="button" className="icon-circle" onClick={() => setMenuOpen(false)} aria-label="Close menu" style={{ fontSize: 22 }}>×</button>
          </div>
          <nav aria-label="Menu">
            {[{ href: "/", label: "Home" }, ...NAV, { href: "/search", label: "Search" }].map((n) => (
              <Link key={n.href} href={n.href} aria-current={(n.href === "/" ? pathname === "/" : active(n.href)) ? "page" : undefined}>{n.label}</Link>
            ))}
          </nav>
          <p>{SITE.tagline}</p>
        </div>
      )}
    </header>
  );
}
