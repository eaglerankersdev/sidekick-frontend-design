import { createHmac, timingSafeEqual } from "node:crypto";

export const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("hex");

/** Constant-time check of a hex HMAC. */
export function verify(payload: string, signature: string | null, secret: string | undefined) {
  if (!secret || !signature || !/^[0-9a-f]{64}$/.test(signature)) return false;
  return timingSafeEqual(Buffer.from(sign(payload, secret), "hex"), Buffer.from(signature, "hex"));
}

/** Same-site path only: no scheme, no host, no protocol-relative `//`. */
export const isSafePath = (path: string | null): path is string => !!path && /^\/(?![/\\])[^\s]*$/.test(path) && path.length <= 512;
