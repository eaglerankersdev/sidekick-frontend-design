import { notFound, permanentRedirect, redirect } from "next/navigation";
import { redirectMap } from "./cms";

/**
 * Called where a page would otherwise 404. Uppercase addresses go to their lowercase form; addresses with a
 * redirect in the CMS go to its destination (301/308 → permanent 308, 302/307 → temporary 307). Everything else,
 * including addresses marked gone (410/451), gets the not-found page.
 * Live pages never reach this, so redirects cost them nothing.
 */
export async function resolveMissing(path: string): Promise<never> {
  const lower = path.toLowerCase();
  if (lower !== path) permanentRedirect(lower);
  let rule: { to?: string | null; type: string } | undefined;
  try {
    rule = (await redirectMap()).get(lower.length > 1 ? lower.replace(/\/+$/, "") : lower);
  } catch {
    rule = undefined; // CMS unreachable: fall through to not found rather than failing the request.
  }
  if (rule?.to) {
    if (rule.type === "302" || rule.type === "307") redirect(rule.to);
    permanentRedirect(rule.to);
  }
  notFound();
}
