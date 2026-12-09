import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { verify } from "@/lib/signing";

/** Listing pages that show items of a collection; visited after a refresh so they rebuild straight away. */
const LISTINGS: Record<string, string[]> = {
  industries: ["/", "/industries"],
  features: ["/features"],
  integrations: ["/integrations"],
  testimonials: ["/"],
  blog: ["/blog"],
  "case-studies": ["/case-studies"],
  nav: ["/"],
  shared: ["/"],
  settings: ["/"],
};

/**
 * Called by SideKick CMS when published content changes. Body: {"tags": string[], "ts": unix seconds},
 * header x-sidekick-signature = HMAC-SHA256(REVALIDATE_SECRET, body). Stale or unsigned calls are rejected.
 */
export async function POST(request: Request) {
  const body = await request.text();
  if (!verify(body, request.headers.get("x-sidekick-signature"), process.env.REVALIDATE_SECRET)) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }
  let parsed: { tags?: unknown; ts?: unknown };
  try {
    parsed = JSON.parse(body);
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }
  const { tags, ts } = parsed;
  if (typeof ts !== "number" || Math.abs(Date.now() / 1000 - ts) > 300) return Response.json({ error: "Expired" }, { status: 401 });
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > 50 || !tags.every((t) => typeof t === "string" && t.length > 0 && t.length <= 256)) {
    return Response.json({ error: "Invalid tags" }, { status: 400 });
  }
  for (const tag of tags) revalidateTag(tag, "max");

  // Visit changed pages once so the next reader already gets the fresh version.
  const origin = new URL(request.url).origin;
  const paths = [...new Set([...tags.filter((t) => t.startsWith("path:")).map((t) => t.slice(5)), ...tags.flatMap((t) => LISTINGS[t] ?? [])])];
  after(() => Promise.allSettled(paths.map((p) => fetch(new URL(p, origin), { cache: "no-store" }))));
  return Response.json({ revalidated: tags });
}
