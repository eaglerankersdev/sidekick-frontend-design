import { z } from "zod";
import { getPricing } from "@/lib/pricing";
import { assistantInstructions } from "@/lib/assistant/knowledge";

export const runtime = "nodejs";
export const maxDuration = 60;

const body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(1200) }))
    .min(1)
    .max(16)
    .refine((m) => m[m.length - 1].role === "user", "last message must be the visitor's"),
});

// Best-effort per-instance limit; the model key stays server-side and every request is short and capped.
const WINDOW_MS = 10 * 60_000;
const LIMIT = 20;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return text("Not allowed.", 403);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return text("You've asked a lot of questions in a short time. Please try again in a few minutes, or book a demo at /contact.", 429);

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return text("Please send a shorter question.", 400);

  const instructions = assistantInstructions(await getPricing());
  const input = parsed.data.messages.map((m) => ({ role: m.role, content: m.content }));
  const openaiKey = process.env.OPENAI_API_KEY || process.env.OPENAI_KEY;
  // Fallback: Vercel AI Gateway, authenticated by the deployment's own OIDC token (no key to manage).
  const gatewayToken = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || req.headers.get("x-vercel-oidc-token");
  if (!openaiKey && !gatewayToken) return text("The SideKick assistant is resting right now. You can still book a demo at /contact.", 503);

  const upstream = await (openaiKey
    ? fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { authorization: `Bearer ${openaiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ model: process.env.ASSISTANT_MODEL || "gpt-6-luna", instructions, input, max_output_tokens: 700, reasoning: { effort: "none" }, store: false, stream: true }),
        cache: "no-store",
        signal: AbortSignal.timeout(45_000),
      })
    : fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
        method: "POST",
        headers: { authorization: `Bearer ${gatewayToken}`, "content-type": "application/json" },
        body: JSON.stringify({ model: process.env.ASSISTANT_GATEWAY_MODEL || "anthropic/claude-haiku-5.5", messages: [{ role: "system", content: instructions }, ...input], max_tokens: 700, stream: true }),
        cache: "no-store",
        signal: AbortSignal.timeout(45_000),
      })
  ).catch(() => null);
  if (!upstream?.ok || !upstream.body) return text("Sorry, I couldn't answer just now. Please try again in a moment.", 502);

  // Re-stream only the answer text; raw provider events never reach the browser.
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const stream = new ReadableStream<Uint8Array>({
    // Keep reading until at least one text chunk is enqueued: a pull that enqueues nothing is never called again.
    async pull(controller) {
      for (;;) {
        let chunk: ReadableStreamReadResult<Uint8Array>;
        try {
          chunk = await reader.read();
        } catch {
          return controller.close();
        }
        if (chunk.done) return controller.close();
        buffer += decoder.decode(chunk.value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        let sent = false;
        for (const event of events) {
          const data = event.split(/\r?\n/).find((l) => l.startsWith("data:"))?.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try {
            const e = JSON.parse(data) as { type?: string; delta?: unknown; choices?: { delta?: { content?: unknown } }[] };
            const piece = e.type === "response.output_text.delta" ? e.delta : e.choices?.[0]?.delta?.content;
            if (typeof piece === "string" && piece) {
              controller.enqueue(encoder.encode(piece));
              sent = true;
            }
          } catch {
            /* ignore malformed provider events */
          }
        }
        if (sent) return;
      }
    },
    cancel() {
      void reader.cancel();
    },
  });
  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
