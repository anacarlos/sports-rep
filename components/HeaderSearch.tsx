"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { filterEvents, filterProducts, money } from "@/lib/catalog";
import { SearchIcon } from "./SiteHeader";

const MAX_PRODUCTS = 4;
const MAX_EVENTS = 3;
const eventDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

type Option = { href: string; title: string; note: string; group?: string };

/**
 * Search box in the top bar. Shows pieces and events as you type; arrow keys move through
 * them, Enter opens one (or the full search page), Escape closes the list.
 */
export function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const query = q.trim().slice(0, 100);
  const products = query ? filterProducts({ q: query }) : [];
  const events = query ? filterEvents({ q: query }) : [];
  const total = products.length + events.length;
  const allHref = `/search?q=${encodeURIComponent(query)}`;

  const options: Option[] = query
    ? [
        ...products.slice(0, MAX_PRODUCTS).map((p, i) => ({
          href: `/products/${p.slug}`, title: p.name, note: `${p.category} · ${money(p.price)}`, group: i === 0 ? "Pieces" : undefined,
        })),
        ...events.slice(0, MAX_EVENTS).map((e, i) => ({
          href: `/events/${e.slug}`, title: e.name, note: `${e.city} · ${eventDate.format(new Date(e.date))}`, group: i === 0 ? "Events" : undefined,
        })),
        { href: allHref, title: total ? `See all ${total} result${total === 1 ? "" : "s"}` : `Search the site for “${query}”`, note: "" },
      ]
    : [];
  const showList = open && query.length > 0;

  // Close and clear after moving to another page.
  useEffect(() => { setOpen(false); setQ(""); setActive(-1); }, [pathname]);

  useEffect(() => {
    if (!showList) return;
    const onDown = (e: PointerEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [showList]);

  function go(href: string) {
    setOpen(false);
    inputRef.current?.blur();
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!query) return;
      e.preventDefault();
      setOpen(true);
      // Positions run from -1 (the input) to the last option, wrapping round at both ends.
      const step = e.key === "ArrowDown" ? 1 : -1;
      const n = options.length + 1;
      setActive((i) => ((Math.min(i, n - 2) + 1 + step + n) % n) - 1);
    } else if (e.key === "Escape") {
      if (showList) { e.preventDefault(); setOpen(false); setActive(-1); }
      else if (q) { e.preventDefault(); setQ(""); }
    }
  }

  // The list can shrink while typing, so an out-of-range position means the input.
  const activeIndex = active >= options.length ? -1 : active;

  return (
    <form
      ref={wrapRef} role="search" className="header-search" action="/search"
      onSubmit={(e) => { e.preventDefault(); if (!query) return; go(activeIndex >= 0 ? options[activeIndex].href : allHref); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      <label className="header-search-field">
        <SearchIcon />
        <span className="sr-only">Search pieces and events</span>
        <input
          ref={inputRef} name="q" type="search" value={q} placeholder="Search" autoComplete="off" maxLength={100}
          role="combobox" aria-autocomplete="list" aria-expanded={showList} aria-controls={listId}
          aria-activedescendant={showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      </label>

      <div className="header-search-panel" hidden={!showList}>
        <p className="sr-only" role="status">{showList ? `${total} result${total === 1 ? "" : "s"}` : ""}</p>
        {showList && total === 0 && <p className="header-search-empty">Nothing matches “{query}” yet.</p>}
        <ul id={listId} role="listbox" aria-label="Search suggestions">
          {showList && options.map((o, i) => (
            <li key={o.href} role="presentation">
              {o.group && <p className="header-search-group" aria-hidden="true">{o.group}</p>}
              <Link
                id={`${listId}-${i}`} href={o.href} role="option" aria-selected={i === activeIndex} tabIndex={-1}
                className={o.note ? "header-search-item" : "header-search-item header-search-all"}
                onMouseEnter={() => setActive(i)} onClick={(e) => { e.preventDefault(); go(o.href); }}
              >
                <b>{o.title}</b>{o.note && <span>{o.note}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </form>
  );
}
