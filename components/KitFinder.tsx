"use client";

// The Kit Finder: a short quiz, a progress bar while Gemini builds the kit, then the kit as a page.
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { recommendKit } from "@/app/kit-finder/actions";
import { saveKit } from "@/app/kits/actions";
import { COLOURS, eventDate, getEvent, getProduct, money, type ColourName } from "@/lib/catalog";
import { KIT_NOTE_MAX, KIT_TITLE_MAX } from "@/lib/kitFields";
import { NEEDS, NOTES_MAX, QUESTIONS, type Answers, type KitResult } from "@/lib/kitQuiz";
import { radioKeys } from "@/lib/radioKeys";
import { plans } from "@/lib/training";
import { AskStrip } from "./AskPodium";
import { Media } from "./Media";
import { useShop } from "./ShopProvider";

const KEY = "podium-kit-finder";
const EMPTY: Answers = { sport: "", conditions: "", level: "", goal: "", budget: "", size: "", colours: "", needs: [], notes: "" };
const WAITING = [
  "Reading your answers…",
  "Checking the weather layers…",
  "Matching pieces to your sport…",
  "Choosing colours you'll like…",
  "Finding your event and plan…",
  "Putting the finishing touches on…",
];

type Saved = { answers: Answers; kit: KitResult };

export function KitFinder() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [kit, setKit] = useState<KitResult | null>(null);
  const [error, setError] = useState("");
  const [signIn, setSignIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Show the last kit again after a refresh (this tab only).
  useEffect(() => {
    try {
      const saved: Saved | null = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      if (saved?.kit?.pieces?.length) {
        setAnswers({ ...EMPTY, ...saved.answers });
        setKit(saved.kit);
      }
    } catch {}
  }, []);

  // Move focus to each new screen's heading, so keyboard and screen reader users follow along.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step, kit, loading]);

  const steps = QUESTIONS.length + 1; // the questions, then the optional extras
  const extras = step === QUESTIONS.length;
  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  function choose(value: string, advance: boolean) {
    setAnswers((a) => ({ ...a, [q.id]: value }));
    if (advance) setTimeout(() => setStep((s) => Math.min(s + 1, QUESTIONS.length)), 180);
  }

  function toggleNeed(value: string) {
    setAnswers((a) => ({ ...a, needs: a.needs.includes(value) ? a.needs.filter((n) => n !== value) : [...a.needs, value] }));
  }

  async function build() {
    setError("");
    setSignIn(false);
    setLoading(true);
    const res = await recommendKit(answers).catch(() => ({ ok: false as const, error: "Couldn't reach Podium. Check your connection and try again." }));
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      setSignIn(!!("signIn" in res && res.signIn));
      return;
    }
    setKit(res.kit);
    sessionStorage.setItem(KEY, JSON.stringify({ answers, kit: res.kit } satisfies Saved));
    window.scrollTo({ top: 0 });
  }

  function restart() {
    sessionStorage.removeItem(KEY);
    setKit(null);
    setAnswers(EMPTY);
    setStep(0);
    setError("");
    window.scrollTo({ top: 0 });
  }

  if (loading) return <Building headingRef={heading} />;
  if (kit) return <KitPage kit={kit} answers={answers} headingRef={heading} onRestart={restart} />;

  const value = extras ? "" : answers[q.id];
  const values = q.options.map((o) => o.value);
  return (
    <section className="wrap page-top kf">
      <div className="kf-quiz">
        <div className="kf-progress-row">
          <p className="eyebrow" style={{ margin: 0 }}>
            Kit Finder · {extras ? "Last step, optional" : `Question ${step + 1} of ${QUESTIONS.length}`}
          </p>
          {step > 0 && (
            <button type="button" className="kf-back" onClick={() => setStep(step - 1)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              Back
            </button>
          )}
        </div>
        <div className="kf-bar" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={steps} aria-valuenow={step + 1}>
          <span style={{ width: `${((step + 1) / steps) * 100}%` }} />
        </div>

        {extras ? (
          <>
            <h1 ref={heading} tabIndex={-1} className="display kf-question" id="kf-q">Anything we should know?</h1>
            <p className="lede" style={{ marginTop: 10 }}>
              Tick any that matter to you, and add conditions or needs in your own words. The more you tell us, the better your kit. You can also skip this.
            </p>

            <fieldset className="kf-needs">
              <legend className="sr-only">Extra needs</legend>
              {NEEDS.map((n) => (
                <button key={n.value} type="button" className="chip-btn kf-need" aria-pressed={answers.needs.includes(n.value)} onClick={() => toggleNeed(n.value)}>
                  {answers.needs.includes(n.value) && <span aria-hidden="true">✓ </span>}
                  {n.label}
                </button>
              ))}
            </fieldset>

            <div className="kf-notes">
              <label htmlFor="kf-notes">In your own words <span className="muted">(optional)</span></label>
              <textarea
                id="kf-notes"
                className="field-input pp-bio-input"
                rows={4}
                maxLength={NOTES_MAX}
                aria-describedby="kf-notes-hint"
                placeholder="For example: I run at 6am in winter and my hands get cold. I'm tall, so I like longer tops. Training for my first race after a knee niggle, so I'm building slowly."
                value={answers.notes}
                onChange={(e) => setAnswers((a) => ({ ...a, notes: e.target.value }))}
              />
              <div className="kf-notes-foot">
                <p className="kf-hint" id="kf-notes-hint">
                  Please don&apos;t include personal details such as your name or contact info. Your answers are sent to Google Gemini to build your kit, and it can&apos;t give medical advice.
                </p>
                <span className="kf-count" aria-hidden="true">{answers.notes.length}/{NOTES_MAX}</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <h1 ref={heading} tabIndex={-1} className="display kf-question" id="kf-q">{q.title}</h1>
            <p className="lede" style={{ marginTop: 10 }}>{q.intro}</p>

            <div role="radiogroup" aria-labelledby="kf-q" className={`kf-options${q.options.length > 5 ? " kf-options-many" : ""}`}>
              {q.options.map((o, i) => (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={value === o.value}
                  className="kf-option"
                  onClick={() => choose(o.value, true)}
                  {...radioKeys(values, value || undefined, (v) => choose(v, false), i)}
                >
                  <span className="kf-option-label">{o.label}</span>
                  {o.note && <span className="kf-option-note">{o.note}</span>}
                </button>
              ))}
            </div>
          </>
        )}

        {error && (
          <p className="kf-error" role="alert">
            {error}
            {signIn && <> <Link href="/sign-in?redirect_url=/kit-finder">Sign in now</Link></>}
          </p>
        )}

        <div className="kf-actions">
          {extras ? (
            <button type="button" className="btn btn-ink" onClick={build}>
              {answers.needs.length || answers.notes.trim() ? "Build my kit" : "Skip and build my kit"}
            </button>
          ) : (
            <button type="button" className="btn btn-ink" disabled={!value} onClick={() => setStep(step + 1)}>Next</button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ while Gemini works */

function Building({ headingRef }: { headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const [pct, setPct] = useState(4);
  const [line, setLine] = useState(0);
  useEffect(() => {
    // We can't know exactly how long the AI takes, so the bar moves quickly at first and then
    // slows as it nears 92%, and the result jumps it to the end.
    const bar = setInterval(() => setPct((p) => Math.min(92, p + Math.max(0.4, (92 - p) * 0.06))), 200);
    const words = setInterval(() => setLine((l) => Math.min(l + 1, WAITING.length - 1)), 1800);
    return () => {
      clearInterval(bar);
      clearInterval(words);
    };
  }, []);
  return (
    <section className="wrap page-top kf">
      <div className="kf-quiz kf-building" aria-busy="true">
        <p className="eyebrow">Kit Finder</p>
        <h1 ref={headingRef} tabIndex={-1} className="display kf-question">Building your kit</h1>
        <div className="kf-bar kf-bar-big" role="progressbar" aria-label="Building your kit" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="kf-waiting" aria-live="polite">{WAITING[line]}</p>
        <p className="kf-hint">Our AI stylist is choosing from the real collection. This usually takes a few seconds.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ the result */

function KitPage({ kit, answers, headingRef, onRestart }: { kit: KitResult; answers: Answers; headingRef: React.RefObject<HTMLHeadingElement | null>; onRestart: () => void }) {
  const { addToBag, openBag, toast } = useShop();
  const { isSignedIn } = useUser();
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(false);

  const pieces = kit.pieces.map((p) => ({ ...p, product: getProduct(p.slug)! })).filter((p) => p.product);
  const total = pieces.reduce((n, p) => n + p.product.price, 0);
  const event = kit.event ? getEvent(kit.event.slug) : undefined;
  const plan = kit.plan ? plans.find((p) => p.slug === kit.plan!.slug) : undefined;
  const size = answers.size !== "unsure" ? answers.size : "";

  function addAll() {
    pieces.forEach((p) => addToBag({ slug: p.slug, colour: p.colour, size }));
    toast(`Added ${pieces.length} pieces to your bag`);
    openBag();
  }

  function save() {
    const form = new FormData();
    form.set("title", kit.title.slice(0, KIT_TITLE_MAX));
    form.set("event", event?.slug ?? "");
    form.set("note", kit.summary.slice(0, KIT_NOTE_MAX));
    pieces.forEach((p) => form.append("products", p.slug));
    startSaving(async () => {
      const res = await saveKit({ status: "idle" }, form).catch(() => null);
      if (res?.status === "success") {
        setSaved(true);
        toast("Saved to your kits");
      } else toast(res?.message ?? "Sorry, your kit couldn't be saved. Please try again.");
    });
  }

  return (
    <div className="kf-result">
      <section className="wrap page-top">
        <div className="kf-hero">
          <p className="eyebrow">Your kit · {kit.source === "ai" ? "Styled by AI" : "Picked by our kit guide"}</p>
          <h1 ref={headingRef} tabIndex={-1} className="display h-page kf-title">{kit.title}</h1>
          <p className="lede">{kit.summary}</p>
          <div className="kf-meta">
            <span><strong>{pieces.length}</strong> {pieces.length === 1 ? "piece" : "pieces"}</span>
            <span><strong>{money(total)}</strong> in total</span>
            {answers.budget !== "any" && total > Number(answers.budget) && (
              <span>{money(total - Number(answers.budget))} over your £{answers.budget} budget</span>
            )}
            {size && <span>Size <strong>{size}</strong></span>}
          </div>
          <div className="hero-actions kf-buttons">
            {size ? (
              <button type="button" className="btn btn-ink" onClick={addAll}>Add the kit to your bag</button>
            ) : (
              <Link href={`/products/${pieces[0].slug}`} className="btn btn-ink">Choose your size</Link>
            )}
            {isSignedIn ? (
              saved ? (
                <Link href="/kits" className="btn btn-line">View in your kits</Link>
              ) : (
                <button type="button" className="btn btn-line" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save as a kit"}</button>
              )
            ) : (
              <Link href="/sign-in?redirect_url=/kit-finder" className="btn btn-line">Sign in to save it</Link>
            )}
            <button type="button" className="btn btn-ghost" onClick={onRestart}>Start again</button>
          </div>
        </div>
      </section>

      {(answers.needs.length > 0 || answers.notes.trim()) && (
        <section className="wrap kf-section" aria-labelledby="kf-asked">
          <div className="kf-asked">
            <div>
              <h2 id="kf-asked" className="h-card kf-h2" style={{ marginBottom: 14 }}>What you asked for</h2>
              {answers.needs.length > 0 && (
                <ul className="kf-asked-needs">
                  {NEEDS.filter((n) => answers.needs.includes(n.value)).map((n) => <li key={n.value}>{n.label}</li>)}
                </ul>
              )}
              {answers.notes.trim() && <blockquote className="kf-asked-notes">{answers.notes.trim()}</blockquote>}
            </div>
            {kit.needsNote && (
              <div className="kf-asked-answer">
                <p className="eyebrow" style={{ marginBottom: 8 }}>How your kit covers it</p>
                <p>{kit.needsNote}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="wrap kf-section" aria-labelledby="kf-pieces">
        <h2 id="kf-pieces" className="h-card kf-h2">The pieces</h2>
        <ul className="kf-pieces">
          {pieces.map((p, i) => (
            <li key={p.slug} className="card">
              <Media tone={p.product.tone} photo={p.product.photo} credit priority={i < 2} className="portrait" ratio={4 / 5} sizes="(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 300px">
                <span className="media-tag">{p.product.category}</span>
              </Media>
              <div className="card-row">
                <h3 className="card-title"><Link href={`/products/${p.slug}`}>{p.product.name}</Link></h3>
                <span style={{ fontSize: 15, whiteSpace: "nowrap" }}>{money(p.product.price)}</span>
              </div>
              <p className="kf-colour">
                <span className="kf-dot" style={{ background: COLOURS[p.colour as ColourName] ?? "var(--band)" }} aria-hidden="true" />
                {p.colour}
              </p>
              <p className="kf-reason">{p.reason}</p>
            </li>
          ))}
        </ul>
        <AskStrip
          title="Questions about this kit?" text="Ask Podium about fit, weather, care or what to wear on the day."
          draft={`About my kit (${pieces.map((p) => p.product.name).join(", ")}): `}
        />
      </section>

      {(event || plan) && (
        <section className="wrap kf-section" aria-labelledby="kf-next">
          <h2 id="kf-next" className="h-card kf-h2">Put it to work</h2>
          <div className="kf-pair">
            {event && (
              <Link href={`/events/${event.slug}`} className="kf-panel">
                <Media tone={event.tone} photo={event.photo} decorative className="landscape" ratio={16 / 9} sizes="(max-width: 700px) 100vw, 50vw" />
                <div className="kf-panel-body">
                  <p className="eyebrow" style={{ margin: 0 }}>Your event · {eventDate(event).long}</p>
                  <h3 className="kf-panel-title">{event.name}</h3>
                  <p>{kit.event!.reason}</p>
                  <span className="kf-link">See the event →</span>
                </div>
              </Link>
            )}
            {plan && (
              <Link href={`/training?sport=${plan.sport}#${plan.slug}`} className="kf-panel kf-panel-plan">
                <div className="kf-panel-body">
                  <p className="eyebrow" style={{ margin: 0 }}>Your plan · {plan.level} · {plan.weeks} weeks</p>
                  <h3 className="kf-panel-title">{plan.name}</h3>
                  <p>{kit.plan!.reason}</p>
                  <span className="kf-link">See the plan →</span>
                </div>
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="wrap kf-section" aria-labelledby="kf-tips">
        <h2 id="kf-tips" className="h-card kf-h2">Stylist&apos;s tips</h2>
        <ol className="kf-tips">
          {kit.tips.map((t, i) => <li key={i}>{t}</li>)}
        </ol>
        <p className="note" style={{ marginTop: 32 }}>
          {kit.source === "ai"
            ? "This kit was put together by Google Gemini from Podium's real collection. AI can get things wrong, so check sizes and details on each piece's page."
            : kit.guideReason === "resting"
              ? "Our AI stylist has had a very busy day and is resting until tomorrow, so our kit guide chose these pieces using the same answers."
              : "Our AI stylist was busy, so our kit guide chose these pieces using the same answers."}{" "}
          Podium is a demo shop, so payments are practice only.
        </p>
      </section>
    </div>
  );
}
