import Link from "next/link";

/** The small print beside a pay or sign-up button. New tab, so a half-filled form or open bag isn't lost. */
export function LegalNote({ action, refunds = false }: { action: string; refunds?: boolean }) {
  const to = (href: string, label: string) => <Link href={href} target="_blank">{label}<span className="sr-only"> (opens in a new tab)</span></Link>;
  return (
    <p className="legal-note">
      By {action}, you agree to our {to("/terms", "terms")}{refunds ? <> and {to("/refunds", "refund policy")}</> : null}. See our {to("/privacy", "privacy policy")}.
    </p>
  );
}
