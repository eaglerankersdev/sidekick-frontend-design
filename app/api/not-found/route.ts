import { sign } from "@/lib/signing";

/**
 * Receives "page not found" beacons from visitors' browsers and forwards the path only (no query string,
 * referrer or visitor data) to SideKick CMS's 404 monitor, signed with the shared secret.
 */
export async function POST(request: Request) {
  const raw = (await request.text()).slice(0, 600);
  let path: unknown;
  try {
    path = JSON.parse(raw).path;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return new Response(null, { status: 400 });
  const cms = process.env.CMS_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!cms || !secret) return new Response(null, { status: 204 });
  const body = JSON.stringify({ path: path.split(/[?#]/)[0].slice(0, 300), ts: Math.floor(Date.now() / 1000) });
  await fetch(new URL("/api/not-found", cms), {
    method: "POST",
    headers: { "content-type": "application/json", "x-sidekick-signature": sign(`404:${body}`, secret) },
    body,
    signal: AbortSignal.timeout(5000),
  }).catch(() => undefined);
  return new Response(null, { status: 204 });
}
