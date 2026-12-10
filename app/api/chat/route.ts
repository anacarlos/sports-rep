// The chat assistant: sends the conversation to Google Gemini and streams the reply back as plain text.
// The API key stays here on the server. Visitors never see it.
import { CHAT_MAX_CHARS, CHAT_MAX_TURNS, systemPrompt } from "@/lib/assistant";

// Fast and light first; the bigger Flash model only if the first one is busy.
const MODELS = ["gemini-flash-lite-latest", "gemini-flash-latest"];
const API = "https://generativelanguage.googleapis.com/v1beta/models";

type Turn = { role: "user" | "assistant"; text: string };

/* ------------------------------------------------------------ fair use */
// Best effort: each server instance keeps its own count, so this slows down one busy visitor
// rather than guaranteeing an exact limit. Google's own daily limit still applies on top.
const PER_MINUTE = 8;
const PER_DAY = 80;
const seen = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < 86_400_000);
  if (recent.length >= PER_DAY || recent.filter((t) => now - t < 60_000).length >= PER_MINUTE) return true;
  recent.push(now);
  seen.set(ip, recent);
  if (seen.size > 5000) seen.delete(seen.keys().next().value!); // keep memory small
  return false;
}

/** Browsers send the page's origin with every POST; it must be this site. */
function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // not from a browser page (for example a health check)
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Keeps only well-formed turns, trims them, and makes the conversation start and end with the visitor. */
function cleanTurns(raw: unknown): Turn[] | null {
  if (!Array.isArray(raw)) return null;
  const turns = raw
    .filter((t): t is Turn => !!t && (t.role === "user" || t.role === "assistant") && typeof t.text === "string")
    .map((t) => ({ role: t.role, text: t.text.trim().slice(0, t.role === "user" ? CHAT_MAX_CHARS : 2000) }))
    .filter((t) => t.text)
    .slice(-CHAT_MAX_TURNS);
  while (turns.length && turns[0].role !== "user") turns.shift();
  return turns.length && turns[turns.length - 1].role === "user" ? turns : null;
}

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return fail(503, "The assistant isn't set up yet.");

  // Only this site's own pages may use the assistant.
  if (!sameSite(req)) return fail(403, "Not allowed.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(ip)) return fail(429, "You're sending messages quickly. Please wait a minute and try again.");

  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail(400, "Something went wrong with that message.");
  }
  const turns = cleanTurns(body.messages);
  if (!turns) return fail(400, "Please type a question first.");

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt() }] },
    contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.text }] })),
    generationConfig: { temperature: 0.5, maxOutputTokens: 700 },
  });

  let upstream: Response | undefined;
  for (const model of MODELS) {
    upstream = await fetch(`${API}/${model}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: payload,
      signal: req.signal,
    }).catch(() => undefined);
    if (upstream?.ok || (upstream && upstream.status !== 429 && upstream.status !== 503)) break;
  }

  if (!upstream?.ok || !upstream.body) {
    if (upstream) console.error("Gemini error", upstream.status, (await upstream.text().catch(() => "")).slice(0, 300));
    return upstream?.status === 429 || upstream?.status === 503
      ? fail(503, "The assistant is very busy right now. Please try again in a little while.")
      : fail(502, "The assistant couldn't answer just now. Please try again.");
  }

  // Gemini sends "data: {json}" lines. Pass on just the text, as it arrives.
  const reader = upstream.body.pipeThrough(new TextDecoderStream()).getReader();
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      let sent = false;
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            let chunk: { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
            try {
              chunk = JSON.parse(line.slice(5));
            } catch {
              continue;
            }
            const text = (chunk.candidates?.[0]?.content?.parts ?? [])
              .filter((p) => !p.thought && p.text)
              .map((p) => p.text)
              .join("");
            if (text) {
              controller.enqueue(encoder.encode(text));
              sent = true;
            }
          }
        }
        if (!sent) controller.enqueue(encoder.encode("Sorry, I couldn't answer that one. Could you ask it another way?"));
      } catch {
        if (!sent) controller.enqueue(encoder.encode("Sorry, the answer was cut off. Please try again."));
      } finally {
        controller.close();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}
