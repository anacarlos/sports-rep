"use client";

import { useState } from "react";
import Link from "next/link";
import { AskStrip } from "./AskPodium";
import { SearchIcon } from "./SiteHeader";
import { matches } from "@/lib/catalog";
import { HELP } from "@/lib/help";

/** Help topics with a contents list and a search box that filters questions as you type. */
export function HelpCentre() {
  const [q, setQ] = useState("");
  const query = q.trim();
  const topics = HELP.map((t) => ({ ...t, items: query ? t.items.filter((i) => matches([t.title, i.q, i.a], query)) : t.items })).filter((t) => t.items.length);
  const count = topics.reduce((n, t) => n + t.items.length, 0);

  return (
    <div className="help-layout">
      <aside className="help-side" data-reveal="">
        <div className="search-field help-search">
          <SearchIcon />
          <label htmlFor="help-q" className="sr-only">Search help</label>
          <input id="help-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help" autoComplete="off" />
        </div>
        <nav aria-label="Help topics">
          <p className="plan-label" style={{ padding: "0 12px" }}>Topics</p>
          <ul className="help-toc">
            {HELP.map((t) => {
              const n = topics.find((x) => x.id === t.id)?.items.length ?? 0;
              return (
                <li key={t.id}>
                  <a href={`#${t.id}`} aria-disabled={n === 0 || undefined}>{t.title}<span>{n}</span></a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="help-main">
        <p className="sr-only" role="status">{query ? `${count} answer${count === 1 ? "" : "s"} for ${query}` : ""}</p>
        {topics.length === 0 && (
          <div className="empty">
            <h2>No answers for &ldquo;{query}&rdquo;</h2>
            <p style={{ marginBottom: 0 }}>Try a different word, or browse the topics.</p>
          </div>
        )}
        {topics.map((t) => (
          <section key={t.id} id={t.id} className="help-topic" aria-labelledby={`${t.id}-title`}>
            <h2 id={`${t.id}-title`} className="h-card">{t.title}</h2>
            <p className="muted help-intro">{t.intro}</p>
            <div className="faq">
              {t.items.map((i) => (
                <details key={i.q} open={query ? true : undefined}>
                  <summary>{i.q}</summary>
                  <div>
                    <p style={{ margin: 0, color: "var(--muted)" }}>{i.a}</p>
                    {i.links && (
                      <p className="help-links">
                        {i.links.map(([label, href]) => <Link key={href} href={href}>{label} →</Link>)}
                      </p>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
        <AskStrip title="Didn&rsquo;t find your answer?" text="Ask Podium, our chat assistant. It knows the collection, the events and how the site works." draft={query} />
      </div>
    </div>
  );
}
