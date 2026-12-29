"use client";

// Calls to action for the chat assistant and Pro, used where people are likely to have a question.
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { AI_LIMITS } from "@/lib/aiAllowance";
import { openChat } from "@/lib/openChat";
import { useTier } from "./ProfileProvider";

/** A strip with an "Ask Podium" button. It opens the chat with `draft` already typed in, ready to finish. */
export function AskStrip({ title, text, draft }: { title: string; text: string; draft?: string }) {
  return (
    <div className="ask-strip">
      <div>
        <h2 className="h-card">{title}</h2>
        <p className="muted">{text}</p>
      </div>
      <button type="button" className="btn btn-line" onClick={() => openChat(draft)}>Ask Podium</button>
    </div>
  );
}

/** The same as a small text link, for busy pages. */
export function AskLink({ label, draft }: { label: string; draft?: string }) {
  return <button type="button" className="kit-add-link ask-link" onClick={() => openChat(draft)}>{label}</button>;
}

/** A mention of Pro. People already on Pro never see it. */
export function ProNudge() {
  const { isLoaded, isSignedIn } = useUser();
  const tier = useTier();
  if (!isLoaded || (isSignedIn && tier !== "free")) return null;
  return (
    <div className="ask-strip">
      <div>
        <h2 className="h-card">More answers with Pro</h2>
        <p className="muted">Ask our chat assistant {AI_LIMITS.chat.proDay} questions a day about kit, events and training.</p>
      </div>
      <Link href="/pricing" className="btn btn-line">See Pro</Link>
    </div>
  );
}
