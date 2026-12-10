"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { eventDate, getEvent, getProduct, type Product } from "@/lib/catalog";
import { PLAN_SPORTS, plansFor, type Plan, type PlanSport } from "@/lib/training";
import { ReadUrl, useSyncUrl } from "./UrlState";
import { Media } from "./Media";

const DEFAULTS = { sport: "Running" };

const isSport = (s: string | null): s is PlanSport => (PLAN_SPORTS as readonly string[]).includes(s ?? "");

export function TrainingBrowser() {
  const [sport, setSport] = useState<PlanSport>("Running");
  const params = useMemo(() => ({ sport }), [sport]);
  useSyncUrl(params, DEFAULTS);
  const list = plansFor(sport);

  // A link to one plan (/training?sport=Swimming#open-water-mile) only finds it once its sport's
  // tab is showing, so scroll to it then. Once per link, so switching tabs later doesn't jump.
  const scrolledTo = useRef("");
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || scrolledTo.current === id) return;
    const el = document.getElementById(id);
    if (el) {
      scrolledTo.current = id;
      el.scrollIntoView({ block: "start" });
    }
  }, [sport]);

  return (
    <>
      <ReadUrl onRead={(u) => { const s = u.get("sport"); setSport(isSport(s) ? s : "Running"); }} />
      <div className="chip-row" data-reveal="">
        <div className="chips" role="group" aria-label="Choose a sport">
          {PLAN_SPORTS.map((s) => (
            <button key={s} type="button" className="chip-btn" aria-pressed={sport === s} onClick={() => setSport(s)}>{s}</button>
          ))}
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>{list.length} plans, beginner to advanced</p>
      </div>
      <p className="sr-only" role="status">Showing {list.length} {sport.toLowerCase()} plans</p>
      <div className="plans">
        {list.map((p) => <PlanCard key={p.slug} plan={p} />)}
      </div>
    </>
  );
}

function PlanCard({ plan: p }: { plan: Plan }) {
  const kit = p.kit.map(getProduct).filter((x): x is Product => !!x);
  const event = p.event ? getEvent(p.event) : undefined;
  const titleId = `plan-${p.slug}`;

  return (
    <article className="plan" id={p.slug} aria-labelledby={titleId}>
      <div className="plan-side">
        <span className={`pill level-${p.level.toLowerCase()}`}>{p.level}</span>
        <h2 id={titleId} className="display plan-name">{p.name}</h2>
        <p className="plan-goal">{p.goal}</p>
        <dl className="plan-stats">
          <div><dt>Length</dt><dd>{p.weeks} weeks</dd></div>
          <div><dt>Sessions</dt><dd>{p.perWeek}</dd></div>
          <div><dt>Time</dt><dd>{p.time}</dd></div>
        </dl>
        {event && (
          <Link href={`/events/${event.slug}`} className="plan-event">
            <span className="muted">Builds to</span>
            <b>{event.name}</b>
            <span className="muted">{eventDate(event).long.replace(/^\w+, /, "")} · {event.city}</span>
          </Link>
        )}
        {kit.length > 0 && (
          <div>
            <p className="plan-label">Kit that suits it</p>
            <ul className="plan-kit">
              {kit.map((k) => (
                <li key={k.slug}>
                  <Link href={`/products/${k.slug}`}>
                    <Media tone={k.tone} photo={k.photo} decorative ratio={1} sizes="48px" />
                    <span>{k.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="plan-main">
        <div>
          <h3 className="plan-label">How it builds</h3>
          <ol className="prep">
            {p.phases.map((ph) => (
              <li key={ph.weeks}>
                <span className="prep-when">{ph.weeks}</span>
                <div><b>{ph.focus}</b><p>{ph.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="faq">
          <details>
            <summary>A typical week</summary>
            <ol className="plan-week">
              {p.week.map(([day, session]) => (
                <li key={day} className={session.startsWith("Rest") ? "rest" : undefined}><span>{day}</span><span>{session}</span></li>
              ))}
            </ol>
          </details>
        </div>
      </div>
    </article>
  );
}
