// Small, simple icons for profile links. Decorative: each link also has a text label.
export type SocialKind = "Website" | "Instagram" | "TikTok" | "X" | "YouTube" | "Strava";

export function SocialIcon({ kind }: { kind: SocialKind }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", "aria-hidden": true as const, focusable: false as const };
  switch (kind) {
    case "Website":
      return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>;
    case "Instagram":
      return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>;
    case "TikTok":
      return <svg {...common} fill="currentColor"><path d="M14.5 3h2.6c.2 1.9 1.6 3.4 3.4 3.6v2.7a6.8 6.8 0 0 1-3.4-1.1v6.4a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v2.8a2.9 2.9 0 1 0 2.1 2.7V3z" /></svg>;
    case "X":
      return <svg {...common} fill="currentColor"><path d="M17.6 3.5h3l-6.6 7.5 7.7 9.5h-6l-4.7-5.8-5.4 5.8h-3l7-7.6L2.3 3.5h6.2l4.3 5.4 4.8-5.4zm-1 15.3h1.7L7.5 5.1H5.7l10.9 13.7z" /></svg>;
    case "YouTube":
      return <svg {...common} fill="currentColor"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" /></svg>;
    case "Strava":
      return <svg {...common} fill="currentColor"><path d="M10.3 2 4 14.2h3.7l2.6-5 2.6 5h3.7L10.3 2zm5.3 12.2-1.8 3.6-1.8-3.6H9.3L13.8 23l4.6-8.8h-2.8z" /></svg>;
  }
}
