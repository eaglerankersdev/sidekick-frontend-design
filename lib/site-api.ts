import { headers } from "next/headers";

export type Api = { status: number; body: unknown } | null;

/**
 * One server-side call to the SideKick API with the site token, the visitor's IP and, when given, the account token.
 * Null = not reachable; "unconfigured" = the site has no API settings. Never import this into a "use server" file's exports.
 */
export async function siteApi(path: string, init: { body?: unknown; key?: string; account?: string; method?: string }): Promise<Api | "unconfigured"> {
  const base = process.env.SIDEKICK_API_URL;
  const token = process.env.SIDEKICK_SITE_TOKEN;
  if (!base || !token) return "unconfigured";
  const clientIp = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim();
  try {
    const res = await fetch(`${base.replace(/\/+$/, "")}${path}`, {
      method: init.method ?? "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${token}`,
        ...(init.body !== undefined ? { "content-type": "application/json" } : {}),
        ...(init.key ? { "Idempotency-Key": init.key } : {}),
        ...(init.account ? { "x-sidekick-account-token": init.account } : {}),
        ...(clientIp ? { "x-sidekick-client-ip": clientIp } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  } catch {
    return null;
  }
}
