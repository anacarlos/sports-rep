// Shared Google Gemini settings and a small per-visitor limit. Server only: the key never reaches the browser.
import "server-only";

export const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";
// Fast and light first, then the bigger Flash model, then a pinned Flash-Lite version that runs on
// separate capacity, for when Google says the newer ones are busy.
export const GEMINI_MODELS = ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-3.1-flash-lite"];

export const geminiKey = () => process.env.GEMINI_API_KEY?.trim() || null;

/**
 * Best-effort fair use: each server instance keeps its own count, so this slows down one busy
 * visitor rather than guaranteeing an exact limit. Google's own daily limit still applies on top.
 */
export function rateLimiter(perMinute: number, perDay: number) {
  const seen = new Map<string, number[]>();
  return function tooMany(ip: string) {
    const now = Date.now();
    const recent = (seen.get(ip) ?? []).filter((t) => now - t < 86_400_000);
    if (recent.length >= perDay || recent.filter((t) => now - t < 60_000).length >= perMinute) return true;
    recent.push(now);
    seen.set(ip, recent);
    if (seen.size > 5000) seen.delete(seen.keys().next().value!); // keep memory small
    return false;
  };
}

/** The visitor's address as Vercel reports it, for the fair-use limit. */
export const visitorIp = (h: Headers) => h.get("x-forwarded-for")?.split(",")[0].trim() || "local";

/**
 * Asks Gemini for a JSON answer that follows `schema`. Tries each model in turn if one is busy.
 * Returns null if every model is busy, fails or times out, so callers can fall back.
 */
export async function geminiJson<T>(opts: { system: string; prompt: string; schema: object; maxMs?: number }): Promise<T | null> {
  const key = geminiKey();
  if (!key) return null;
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
    generationConfig: { temperature: 0.6, maxOutputTokens: 1500, responseMimeType: "application/json", responseSchema: opts.schema },
  });
  // Two rounds through the models, with a short pause between, because "busy" usually passes quickly.
  const attempts = [...GEMINI_MODELS, ...GEMINI_MODELS];
  const deadline = Date.now() + (opts.maxMs ?? 35_000); // total time allowed, across every try
  for (const [i, model] of attempts.entries()) {
    if (deadline - Date.now() < 2000) break;
    if (i === GEMINI_MODELS.length) await new Promise((r) => setTimeout(r, 1500));
    try {
      const res = await fetch(`${GEMINI_API}/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(Math.min(20_000, deadline - Date.now())),
      });
      if (!res.ok) {
        console.error("Gemini error", model, res.status, (await res.text().catch(() => "")).slice(0, 200));
        if (res.status === 404 || res.status === 429 || res.status === 503) continue; // busy or retired: try the next model
        return null; // anything else (a bad key, say) won't fix itself
      }
      const data = await res.json();
      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .filter((p: { thought?: boolean; text?: string }) => !p.thought && p.text)
        .map((p: { text: string }) => p.text)
        .join("");
      return JSON.parse(text) as T;
    } catch (err) {
      console.error("Gemini request failed", model, err instanceof Error ? err.message : err);
    }
  }
  return null;
}
