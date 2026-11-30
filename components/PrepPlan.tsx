"use client";

import { useEffect, useState } from "react";
import type { Phase } from "@/lib/guides";

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Training outline counting down to the event. The countdown uses the visitor's clock, so it runs after hydration. */
export function PrepPlan({ date, phases }: { date: string; phases: Phase[] }) {
  const [weeks, setWeeks] = useState<number | null>(null);
  useEffect(() => {
    setWeeks(Math.max(0, Math.floor((new Date(date + "T00:00:00").getTime() - Date.now()) / WEEK)));
  }, [date]);

  const first = Math.max(...phases.map((p) => p.from));
  // Shown from the fewest weeks out to the most.
  const ordered = [...phases].sort((a, b) => a.to - b.to);
  const current = weeks === null ? -1 : ordered.findIndex((p) => weeks <= p.from && weeks >= p.to);
  let status = "";
  if (weeks !== null) {
    const left = weeks === 0 ? "This week" : `${weeks} week${weeks === 1 ? "" : "s"} to go`;
    status = weeks > first ? `${left}. The plan starts ${weeks - first} week${weeks - first === 1 ? "" : "s"} from now.` : `${left}.`;
  }

  return (
    <div>
      <div className="prep-head">
        <h2 className="h-card">Getting ready</h2>
        <p className="prep-count" aria-live="polite">{status}</p>
      </div>
      <ol className="prep">
        {ordered.map((p, i) => (
          <li key={p.title} className={i === current ? "now" : undefined} aria-current={i === current ? "step" : undefined}>
            <span className="prep-when">{p.to === 0 ? (p.from === 1 ? "Final week" : `Last ${p.from} weeks`) : `${p.to}–${p.from} weeks`}</span>
            <div><b>{p.title}{i === current && <span className="prep-now">You are here</span>}</b><p>{p.text}</p></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
