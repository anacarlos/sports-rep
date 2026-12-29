import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { AdminTabs } from "@/components/AdminTabs";
import { checkAdmin } from "@/lib/adminAccess";
import { AI_LIMITS, questions } from "@/lib/aiAllowance";
import { aiUsageToday, type AiUsage } from "@/lib/aiUsage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Admin: AI Usage", index: false, description: "Podium admin: today's chat assistant and Kit Finder usage, and fair-use limits." });

export default async function AdminAiPage() {
  await connection(); // Always the latest numbers.

  // Signed-out visitors never get here: proxy.ts sends them to /sign-in first.
  const access = await checkAdmin();

  let usage: AiUsage | null = null;
  if (access === "admin") {
    try {
      usage = await aiUsageToday();
    } catch (err) {
      console.error("Admin: loading AI usage failed:", err);
    }
  }

  return (
    <section className="wrap page-top admin">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="display admin-title">AI usage today</h1>
        </div>
      </div>

      {access !== "admin" ? (
        <div className="admin-note">
          <p><strong>This page is for Podium admins only.</strong></p>
          <p className="muted">Your account doesn&rsquo;t have admin access. If you think it should, ask the site owner to add it.</p>
          <p><Link href="/" className="btn btn-ghost">Back to the home page</Link></p>
        </div>
      ) : (
        <>
          <AdminTabs />
          {usage === null ? (
            <p className="admin-note" role="alert">Sorry, the usage couldn&rsquo;t be loaded from Supabase. Please refresh in a moment.</p>
          ) : (
            <UsagePanel u={usage} />
          )}
        </>
      )}
    </section>
  );
}

function UsagePanel({ u }: { u: AiUsage }) {
  const pct = Math.min(100, Math.round((u.geminiToday / u.cap) * 100));
  const denied = u.denied.perMinute + u.denied.perDay + u.denied.siteCap;
  return (
    <div className="admin-body">
      <div className="ai-cap">
        <div className="ai-cap-row">
          <p className="ai-cap-label">Gemini requests, whole site</p>
          <p className="ai-cap-num"><strong>{u.geminiToday.toLocaleString("en-GB")}</strong> of {u.cap.toLocaleString("en-GB")}</p>
        </div>
        <div className="kf-bar" role="progressbar" aria-label="Share of today's AI cap used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} style={{ margin: "12px 0 8px" }}>
          <span style={{ width: `${pct}%`, background: pct >= 90 ? "var(--error)" : undefined }} />
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          {pct >= 100
            ? "Today's cap is reached: the chat is resting and the Kit Finder is using the built-in kit guide until midnight (UTC)."
            : `${pct}% of today's cap. It resets at midnight (UTC). Change it with AI_DAILY_CAP in Vercel's environment variables.`}
        </p>
      </div>

      <ul className="ai-stats">
        <Stat value={u.chatMessages} label="Chat messages" note={`from ${u.chatPeople} ${u.chatPeople === 1 ? "person" : "people"}`} />
        <Stat value={u.kits} label="Kits built" note={`from ${u.kitPeople} ${u.kitPeople === 1 ? "person" : "people"}`} />
        <Stat value={u.kitsReused} label="Kits reused" note="same answers as earlier, no Gemini request" />
        <Stat value={denied} label="Turned away" note={`${u.denied.perMinute} too fast · ${u.denied.perDay} daily limit · ${u.denied.siteCap} site cap`} />
      </ul>

      <div className="admin-note" style={{ maxWidth: "none" }}>
        <p><strong>Fair-use limits</strong></p>
        <p className="muted">
          Chat: {questions(AI_LIMITS.chat.freeDay)} a day on Free (and for visitors who aren&rsquo;t signed in), {AI_LIMITS.chat.proDay} on Pro. Change someone&rsquo;s plan under Users and roles.
          Kit Finder: {AI_LIMITS.kit.visitorDay} kits a day per visitor, {AI_LIMITS.kit.memberDay} when signed in, and up to {AI_LIMITS.kit.perMinute} a minute.
          Bots and scripts can&rsquo;t use either. Visitors are counted by a hashed, daily-changing code, never their address. Limits are set in <code>lib/aiAllowance.ts</code>.
        </p>
      </div>
    </div>
  );
}

function Stat({ value, label, note }: { value: number; label: string; note: string }) {
  return (
    <li className="ai-stat">
      <span className="ai-stat-num">{value.toLocaleString("en-GB")}</span>
      <span className="ai-stat-label">{label}</span>
      <span className="ai-stat-note">{note}</span>
    </li>
  );
}
