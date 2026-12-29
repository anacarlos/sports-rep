"use client";

// The chat bubble in the bottom-left corner and the small chat window it opens.
// Replies come from /api/chat (Google Gemini) and appear as they're written.
import Link from "next/link";
import { Fragment, useCallback, useEffect, useId, useRef, useState } from "react";
import { AI_LIMITS, questions, type ChatAllowance } from "@/lib/aiAllowance";
import { OPEN_CHAT } from "@/lib/openChat";
import { useTier } from "./ProfileProvider";

type Turn = { role: "user" | "assistant"; text: string; error?: boolean };

const KEY = "podium-chat";
const MAX_CHARS = 500; // matches CHAT_MAX_CHARS on the server
const STARTERS = [
  "What should I wear for the Coastal Half Marathon?",
  "Which events are coming up?",
  "I'm new to running. Where do I start?",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [restored, setRestored] = useState(false);
  const tier = useTier();
  const [allowance, setAllowance] = useState<ChatAllowance | null>(null);
  const pro = (allowance?.tier ?? tier) === "pro";
  const out = allowance?.left === 0 && !busy;
  const panelId = useId();
  const titleId = useId();
  const bubble = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  // Keep the conversation while the visitor moves around the site (this tab only).
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setTurns(saved);
    } catch {}
    setRestored(true);
    return () => abort.current?.abort();
  }, []);
  // Only save once the restored conversation has rendered, so the empty first render never overwrites it.
  useEffect(() => {
    if (restored && !busy) sessionStorage.setItem(KEY, JSON.stringify(turns.slice(-30)));
  }, [restored, turns, busy]);

  // How many questions are left today. Returns null if it can't be checked; the server has the final say anyway.
  const checkAllowance = useCallback(async () => {
    const a = (await fetch("/api/chat").then((r) => (r.ok ? r.json() : null)).catch(() => null)) as ChatAllowance | null;
    setAllowance(a);
    return a;
  }, []);
  // Check when the chat opens, when the plan changes, and on coming back to the tab (it may be a new day).
  useEffect(() => {
    if (!open) return;
    const check = () => { if (document.visibilityState === "visible") checkAllowance(); };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [open, tier, checkAllowance]);

  // Other parts of the site can open the chat with a question started (see lib/openChat.ts).
  useEffect(() => {
    const onOpen = (e: Event) => {
      const start = (e as CustomEvent<string>).detail;
      if (start) setDraft(start.slice(0, MAX_CHARS));
      setOpen(true);
    };
    window.addEventListener(OPEN_CHAT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (out) { card.current?.focus(); return; }
    const el = input.current;
    el?.focus();
    el?.setSelectionRange(el.value.length, el.value.length);
  }, [open, out]);

  // Follow the newest message.
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, open, out]);

  function close() {
    setOpen(false);
    bubble.current?.focus();
  }

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_CHARS);
    if (!question || busy) return;
    // Leave out failed exchanges: the error notes and the questions that got them.
    const answered = turns.filter((t, i) => !t.error && !(t.role === "user" && turns[i + 1]?.error));
    const history = [...answered.map(({ role, text }) => ({ role, text })), { role: "user" as const, text: question }];
    setTurns([...turns, { role: "user", text: question }, { role: "assistant", text: "" }]);
    setDraft("");
    setBusy(true);

    const replaceLast = (t: Turn) => setTurns((all) => [...all.slice(0, -1), t]);
    const failed = (text: string) => {
      replaceLast({ role: "assistant", text, error: true });
      setDraft((d) => d || question); // ready to send again
    };
    const controller = new AbortController();
    abort.current = controller;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 429 && (await checkAllowance())?.left === 0) {
          // Out of questions: the card explains it, so take the unanswered question back out.
          setTurns(turns);
          setDraft(question);
          return;
        }
        failed(data.error ?? "The assistant couldn't answer just now. Please try again.");
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += value;
        replaceLast({ role: "assistant", text: answer });
      }
      await checkAllowance();
    } catch {
      if (!controller.signal.aborted) {
        failed("Couldn't reach the assistant. Check your connection and try again.");
      }
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  }

  function clear() {
    abort.current?.abort();
    setTurns([]);
    setBusy(false);
    input.current?.focus();
  }

  return (
    <>
      {open && (
        <div
          id={panelId}
          className="chat-panel"
          role="dialog"
          aria-labelledby={titleId}
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <div className="chat-head">
            <div>
              <h2 id={titleId} className="chat-title">Ask Podium</h2>
              <p className="chat-sub">Kit, events, training and the site</p>
            </div>
            <div className="chat-head-actions">
              {turns.length > 0 && (
                <button type="button" className="chat-text-btn" onClick={clear}>New chat</button>
              )}
              <button type="button" className="chat-icon-btn" onClick={close} aria-label="Close chat">
                <CloseIcon />
              </button>
            </div>
          </div>

          <div ref={log} className="chat-log" role="log" aria-live="polite" aria-busy={busy}>
            {turns.length === 0 ? (
              <div className="chat-empty">
                <p>Hi! I can help you pick kit, find an event or choose a training plan. What are you training for?</p>
                {!out && <div className="chat-starters">
                  {STARTERS.map((s) => (
                    <button key={s} type="button" className="chat-starter" onClick={() => send(s)}>{s}</button>
                  ))}
                </div>}
              </div>
            ) : (
              turns.map((t, i) => (
                <div key={i} className={`chat-msg chat-${t.role}${t.error ? " chat-error" : ""}`}>
                  <span className="sr-only">{t.role === "user" ? "You:" : "Podium:"} </span>
                  {t.text ? (
                    t.role === "assistant" ? <Rich text={t.text} onLink={() => window.innerWidth < 600 && setOpen(false)} /> : t.text
                  ) : (
                    <span className="chat-typing" aria-label="Writing a reply"><i /><i /><i /></span>
                  )}
                </div>
              ))
            )}
          </div>

          {out ? (
            <div ref={card} className="chat-out" tabIndex={-1} role="status">
              {pro ? (
                <p><strong>That&apos;s today&apos;s {questions(AI_LIMITS.chat.proDay)} used.</strong> You&apos;ll have {AI_LIMITS.chat.proDay} more tomorrow.</p>
              ) : (
                <>
                  <p><strong>{AI_LIMITS.chat.freeDay === 1 ? "That was today's free question." : "Those were today's free questions."}</strong> Pro gives you {AI_LIMITS.chat.proDay} a day, or come back tomorrow for another.</p>
                  <Link href="/pricing" className="btn btn-ink" onClick={() => window.innerWidth < 600 && setOpen(false)}>See Pro</Link>
                </>
              )}
            </div>
          ) : <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <label htmlFor={`${panelId}-q`} className="sr-only">Your question</label>
            <textarea
              id={`${panelId}-q`}
              ref={input}
              className="chat-input"
              rows={1}
              value={draft}
              maxLength={MAX_CHARS}
              placeholder="Ask a question…"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(draft);
                }
              }}
            />
            <button type="submit" className="chat-send" disabled={busy || !draft.trim()} aria-label="Send">
              <SendIcon />
            </button>
          </form>}
          <p className="chat-note">
            {out ? null : pro ? <>Pro: {allowance?.left != null ? `${allowance.left} of ${questions(allowance.limit)} left today` : `${questions(AI_LIMITS.chat.proDay)} a day`}.</> : <>Free: {questions(AI_LIMITS.chat.freeDay)} a day. <Link href="/pricing" onClick={() => window.innerWidth < 600 && setOpen(false)}>See Pro</Link>.</>}{" "}
            Answers come from Google Gemini and can be wrong. Please don&apos;t share personal details.
          </p>
        </div>
      )}

      <button
        ref={bubble}
        type="button"
        className="chat-bubble"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close chat" : "Chat with the Podium assistant"}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <CloseIcon /> : <ChatIcon />}
      </button>
    </>
  );
}

/* ------------------------------------------------------------ simple formatting */
// The assistant writes a little Markdown: paragraphs, "- " lists, **bold** and [links](/path).
// Only links to this site's own pages become links; anything else stays as plain text.

function Rich({ text, onLink }: { text: string; onLink: () => void }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (lines.length && lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => <li key={j}><Inline text={l.replace(/^\s*[-*•]\s+/, "")} onLink={onLink} /></li>)}
            </ul>
          );
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={l.replace(/^\s*[-*•]\s+/, "• ")} onLink={onLink} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

function Inline({ text, onLink }: { text: string; onLink: () => void }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (link) {
          const [, label, href] = link;
          return href.startsWith("/") && !href.startsWith("//") ? (
            <Link key={i} href={href} onClick={onLink}>{label}</Link>
          ) : (
            <Fragment key={i}>{label}</Fragment>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/* ------------------------------------------------------------ icons */

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" />
      <path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="2.4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}
