import { z } from "zod";
import { assistantInstructions } from "@/lib/assistant/knowledge";

export const runtime = "nodejs";
export const maxDuration = 60;

const body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(1200) }))
    .min(1)
    .max(16)
    .refine((m) => m.at(-1)?.role === "user", "last message must be the visitor's"),
});

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

// The assistant answers through the SideKick API (POST /v1/public/site-assistant) with the same AI as the CRM. The site
// token stays on this server; the API checks it, limits each visitor and never returns the provider's words.
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return text("Not allowed.", 403);

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return text("Please send a shorter question.", 400);

  const base = process.env.SIDEKICK_API_URL;
  const token = process.env.SIDEKICK_SITE_TOKEN;
  if (!base || !token) return text("The SideKick assistant is resting right now. You can still book a demo at /contact.", 503);
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();

  const upstream = await fetch(`${base.replace(/\/+$/, "")}/v1/public/site-assistant`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      ...(clientIp ? { "x-sidekick-client-ip": clientIp } : {}),
    },
    body: JSON.stringify({ instructions: assistantInstructions(), messages: parsed.data.messages }),
    cache: "no-store",
    signal: AbortSignal.timeout(45_000),
  }).catch(() => null);

  if (upstream?.status === 429)
    return text("You've asked a lot of questions in a short time. Please try again in a few minutes, or book a demo at /contact.", 429);
  if (!upstream?.ok || !upstream.body) return text("Sorry, I couldn't answer just now. Please try again in a moment.", 502);
  // Already plain answer text from the API: pass the stream straight through.
  return new Response(upstream.body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
