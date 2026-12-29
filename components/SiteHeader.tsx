"use client";

import { Show, SignOutButton, UserButton } from "@clerk/nextjs";
import { HeaderSearch } from "./HeaderSearch";
import { HeartIcon } from "./FavoriteButton";
import { useFavorites, useRole, useTier, useUsername } from "./ProfileProvider";
import { ThemeToggle } from "./ThemeToggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { events, SITE } from "@/lib/catalog";
import { PLAN_SPORTS } from "@/lib/training";
import { useShop } from "./ShopProvider";

const NAV_BEFORE = [
  { href: "/products", label: "Collection" },
  { href: "/events", label: "Events" },
];
const NAV_AFTER = [{ href: "/insights", label: "Insights" }, { href: "/pricing", label: "Pricing" }];

/** Everything in the Guides menu: the workout plans and each event's "Plan your day" guide. */
const GUIDES = [
  {
    title: "Workout plans",
    all: { href: "/training", label: "All workout plans" },
    links: PLAN_SPORTS.map((s) => ({ href: `/training?sport=${s}`, label: `${s} plans`, note: "Beginner to advanced" })),
  },
  {
    title: "Event guides",
    all: { href: "/events", label: "All events" },
    links: [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6).map((e) => ({ href: `/events/${e.slug}#plan`, label: e.name, note: `Getting there, prep and FAQs · ${e.city}` })),
  },
];

/** Extra links shown under the Guides columns. */
const MORE = [
  { href: "/style-guides", label: "Style guides", note: "What to wear, and which piece to choose" },
  { href: "/kit-finder", label: "Kit Finder", note: "Seven questions, a kit styled by AI" },
  { href: "/locations", label: "Locations", note: "Where events happen" },
  { href: "/volunteer", label: "Volunteer", note: "Help out at an event" },
  { href: "/help", label: "Help centre", note: "Answers about every part of Podium" },
];

const UserIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
);

const ProfileIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="11" r="2.5" /><path d="M5.5 17c.8-1.8 2-2.7 3.5-2.7s2.7.9 3.5 2.7M15 10h3M15 13.5h3" /></svg>
);

const KitIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z" /></svg>
);

const ProIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" /></svg>
);

const AdminIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" /></svg>
);

export function SearchIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

const Chevron = () => (
  <svg className="chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
);

export function SiteHeader() {
  const pathname = usePathname();
  const { bagCount, openBag } = useShop();
  // Only shows the Admin links; the admin page and its actions check this again on the server.
  const isAdmin = useRole() === "admin";
  const isFree = useTier() === "free";
  const username = useUsername();
  const favCount = useFavorites().favorites?.length ?? 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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
  // A firmer background once the page scrolls under the header.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => pathname.startsWith(href);
  const navLink = (n: { href: string; label: string }) => (
    <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>{n.label}</Link>
  );

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <Link href="/" className="wordmark" aria-label={`${SITE.name}, home`}>{SITE.wordmark}</Link>
        <nav className="main-nav" aria-label="Main">
          {NAV_BEFORE.map(navLink)}
          <GuidesMenu pathname={pathname} />
          {NAV_AFTER.map(navLink)}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <HeaderSearch />
          <Link href="/search" className="icon-circle search-link" aria-label="Search"><SearchIcon /></Link>
          <Show when="signed-out">
            <Link href="/sign-in" className="account-btn signin-btn" aria-current={active("/sign-in") || active("/sign-up") ? "page" : undefined}><UserIcon /><span className="signin-label">Sign in</span></Link>
          </Show>
          <Show when="signed-in">
            <Link href="/favorites" className="icon-circle fav-link" aria-current={active("/favorites") ? "page" : undefined} aria-label={`My favourites, ${favCount} saved`}>
              <HeartIcon size={17} />
              {favCount > 0 && <span className="fav-count" aria-hidden="true">{favCount > 99 ? "99+" : favCount}</span>}
            </Link>
            {/* Clerk's account menu: Account settings, Admin (admins only) and Sign out. */}
            <span className="user-btn">
              <UserButton>
                <UserButton.MenuItems>
                  {username && <UserButton.Link label="My profile" labelIcon={<ProfileIcon />} href={`/u/${username}`} />}
                  <UserButton.Link label={favCount ? `Favorites (${favCount})` : "Favorites"} labelIcon={<HeartIcon size={15} />} href="/favorites" />
                  <UserButton.Link label="My kits" labelIcon={<KitIcon />} href="/kits" />
                  <UserButton.Link label="Account settings" labelIcon={<UserIcon />} href="/account" />
                  {isFree && <UserButton.Link label="Go Pro" labelIcon={<ProIcon />} href="/pricing" />}
                  {isAdmin && <UserButton.Link label="Admin" labelIcon={<AdminIcon />} href="/admin" />}
                  <UserButton.Action label="manageAccount" />
                  <UserButton.Action label="signOut" />
                </UserButton.MenuItems>
              </UserButton>
            </span>
          </Show>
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
          <nav aria-label="Menu" className="menu-sheet-nav">
            {[{ href: "/", label: "Home" }, ...NAV_BEFORE].map((n) => (
              <Link key={n.href} href={n.href} aria-current={(n.href === "/" ? pathname === "/" : active(n.href)) ? "page" : undefined}>{n.label}</Link>
            ))}
            <MobileGuides pathname={pathname} onNavigate={() => setMenuOpen(false)} />
            {[...NAV_AFTER, { href: "/style-guides", label: "Style guides" }, { href: "/kit-finder", label: "Kit Finder" }, { href: "/locations", label: "Locations" }, { href: "/volunteer", label: "Volunteer" }, { href: "/help", label: "Help" }, { href: "/search", label: "Search" }].map(navLink)}
            <Show when="signed-out">{navLink({ href: "/sign-in", label: "Sign in" })}</Show>
            <Show when="signed-in">
              {username && navLink({ href: `/u/${username}`, label: "My profile" })}
              <Link href="/favorites" className="menu-fav" aria-current={active("/favorites") ? "page" : undefined}>
                <HeartIcon size={20} /> Favorites
                {favCount > 0 && <span className="fav-count">{favCount}</span>}
              </Link>
              {navLink({ href: "/kits", label: "My kits" })}
              {navLink({ href: "/account", label: "Account settings" })}
              {isAdmin && navLink({ href: "/admin", label: "Admin" })}
              <SignOutButton><button type="button" className="menu-signout">Sign out</button></SignOutButton>
            </Show>
          </nav>
          <p>{SITE.tagline}</p>
        </div>
      )}
    </header>
  );
}

/** Desktop drop-down. Opens on click or hover; Escape, clicking outside or tabbing away closes it. */
function GuidesMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const panelId = useId();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const hover = (next: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(next), next ? 80 : 220);
  };

  return (
    <div
      ref={wrapRef} className="nav-drop"
      onPointerEnter={hover(true)} onPointerLeave={hover(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      <button
        ref={btnRef} type="button" className="nav-drop-btn" aria-expanded={open} aria-controls={panelId}
        data-current={["/training", "/style-guides", "/sports", "/compare", "/kit-finder", "/locations", "/volunteer", "/help"].some((p) => pathname.startsWith(p)) || undefined} onClick={() => setOpen((o) => !o)}
      >
        Guides <Chevron />
      </button>
      <div id={panelId} className="nav-panel" hidden={!open}>
        <p className="nav-panel-intro">Free guides to help you train, choose kit and plan your event day.</p>
        <div className="nav-panel-cols">
          {GUIDES.map((g) => (
            <div key={g.title}>
              <p className="nav-panel-title">{g.title}</p>
              <ul>
                {g.links.map((l) => (
                  <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)}><b>{l.label}</b><span>{l.note}</span></Link></li>
                ))}
              </ul>
              <Link href={g.all.href} className="nav-panel-all" onClick={() => setOpen(false)}>{g.all.label} →</Link>
            </div>
          ))}
        </div>
        <ul className="nav-panel-more">
          {MORE.map((l) => (
            <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)}><b>{l.label}</b><span>{l.note}</span></Link></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The same guides inside the mobile menu, as an expandable section. */
function MobileGuides({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const [open, setOpen] = useState(pathname.startsWith("/training"));
  const id = useId();
  return (
    <div className="menu-guides">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        Guides <Chevron />
      </button>
      <div id={id} hidden={!open}>
        {GUIDES.map((g) => (
          <div key={g.title} className="menu-guides-group">
            <p>{g.title}</p>
            <ul>
              {g.links.map((l) => <li key={l.href}><Link href={l.href} onClick={onNavigate}>{l.label}</Link></li>)}
              <li><Link href={g.all.href} onClick={onNavigate} className="all">{g.all.label} →</Link></li>
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
