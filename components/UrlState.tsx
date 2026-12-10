"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

/**
 * Filters live in the address bar (?category=Run) so views can be shared, but the pages
 * themselves are pre-built and served from the CDN. So the server never reads the
 * address: each page renders its default view, and these helpers read and write the
 * address in the browser.
 */

/** The query string we last wrote ourselves, so ReadUrl can ignore our own updates. */
let lastWritten: string | null = null;

/** Keep the address bar in step with filters, without a navigation. */
export function useSyncUrl(params: Record<string, string>, defaults: Record<string, string>) {
  const mounted = useRef(false);
  useEffect(() => {
    // Skip the first run: on load the filters are still the defaults and the address is the
    // source of truth, so writing now would wipe ?category=… before ReadUrl has applied it.
    if (!mounted.current) { mounted.current = true; return; }
    const qs = new URLSearchParams(Object.entries(params).filter(([k, v]) => v && v !== defaults[k])).toString();
    lastWritten = qs;
    // Keep any #anchor, so a link to one plan or place still points at it.
    window.history.replaceState(window.history.state, "", (qs ? `?${qs}` : window.location.pathname) + window.location.hash);
  }, [params, defaults]);
}

function Reader({ onRead }: { onRead: (params: URLSearchParams) => void }) {
  const search = useSearchParams();
  const qs = search.toString();
  const latest = useRef(onRead);
  const first = useRef(true);
  useEffect(() => { latest.current = onRead; });
  useEffect(() => {
    // Always apply on load; after that, skip our own replaceState (already in state).
    if (!first.current && qs === lastWritten) return;
    first.current = false;
    latest.current(new URLSearchParams(qs));
  }, [qs]);
  return null;
}

/**
 * Calls `onRead` with the address bar's query on load and whenever a link changes it
 * (for example the Guides menu opening another sport). Renders nothing.
 */
export function ReadUrl({ onRead }: { onRead: (params: URLSearchParams) => void }) {
  return <Suspense fallback={null}><Reader onRead={onRead} /></Suspense>;
}
