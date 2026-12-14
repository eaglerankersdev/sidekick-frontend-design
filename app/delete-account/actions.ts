"use server";

import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { siteApi, type Api } from "@/lib/site-api";
import { EMAIL, UUID } from "@/lib/inquiry";
import { CODE, PUBLIC_ID, challengeSchema, verifiedSchema } from "@/lib/upgrade";
import {
  DELETE_COOKIE,
  DELETE_COOKIE_MAX_AGE,
  DELETE_COOKIE_PATH,
  DELETE_MESSAGES as M,
  DELETION_CONFIRMATION,
  acceptedSchema,
  blockedSchema,
} from "@/lib/account-deletion";

type Fail = { ok: false; error: string; expired?: boolean; field?: "email" | "code" | "confirmation" };

const common = (r: Api | "unconfigured"): Fail => {
  if (r === "unconfigured" || r?.status === 503) return { ok: false, error: M.unavailable };
  if (r?.status === 429) return { ok: false, error: M.rateLimited };
  return { ok: false, error: M.failed };
};
const answered = (r: Api | "unconfigured"): r is NonNullable<Api> => !!r && r !== "unconfigured";

/** Step 1: the same neutral answer whether or not the email has an account. */
export async function requestDeletionCode(email: string): Promise<{ ok: true; challengeId: string; expiresAt: string } | Fail> {
  const value = String(email ?? "").trim();
  if (!EMAIL.test(value) || value.length > 254) return { ok: false, error: M.email, field: "email" };
  const r = await siteApi("/v1/public/account-codes", { body: { email: value, purpose: "deletion" }, key: randomUUID() });
  if (answered(r) && (r.status === 202 || r.status === 200)) {
    const parsed = challengeSchema.safeParse(r.body);
    if (parsed.success) return { ok: true, ...parsed.data };
  }
  if (answered(r) && (r.status === 400 || r.status === 422)) return { ok: false, error: M.email, field: "email" };
  return common(r);
}

/** Step 2: on success the account token goes into an httpOnly cookie on /delete-account only. */
export async function verifyDeletionCode(challengeId: string, code: string): Promise<{ ok: true; email: string } | Fail> {
  const digits = String(code ?? "").replace(/\D/g, "");
  if (!PUBLIC_ID.test(String(challengeId))) return { ok: false, error: M.expired, expired: true };
  if (!CODE.test(digits)) return { ok: false, error: M.code, field: "code" };
  const r = await siteApi(`/v1/public/account-codes/${encodeURIComponent(challengeId)}/verify`, { body: { code: digits } });
  if (answered(r) && r.status === 200) {
    const parsed = verifiedSchema.safeParse(r.body);
    if (!parsed.success) return { ok: false, error: M.failed };
    const host = (await headers()).get("host");
    (await cookies()).set(DELETE_COOKIE, parsed.data.accountToken, {
      httpOnly: true,
      secure: !(!!host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)),
      sameSite: "strict",
      path: DELETE_COOKIE_PATH,
      maxAge: DELETE_COOKIE_MAX_AGE,
    });
    return { ok: true, email: parsed.data.email };
  }
  if (answered(r) && (r.status === 400 || r.status === 404 || r.status === 410)) return { ok: false, error: M.codeInvalid, field: "code" };
  return common(r);
}

export type DeletionResult =
  | { ok: true; requestId: string; automatic: boolean }
  | { ok: false; blocked: string[] }
  | Fail;

/** Step 3: files the deletion request. The exact confirmation words are checked here and again by the API. */
export async function confirmDeletion(confirmation: string, idempotencyKey: string): Promise<DeletionResult> {
  if (String(confirmation ?? "").trim() !== DELETION_CONFIRMATION) return { ok: false, error: M.confirmation, field: "confirmation" };
  const jar = await cookies();
  const account = jar.get(DELETE_COOKIE)?.value;
  if (!account) return { ok: false, error: M.expired, expired: true };
  const r = await siteApi("/v1/public/account-deletion", {
    body: { confirmation: DELETION_CONFIRMATION },
    account,
    key: UUID.test(idempotencyKey) ? idempotencyKey : randomUUID(),
  });
  if (answered(r) && r.status >= 200 && r.status < 300) {
    const parsed = acceptedSchema.safeParse(r.body);
    if (!parsed.success) return { ok: false, error: M.failed };
    jar.delete({ name: DELETE_COOKIE, path: DELETE_COOKIE_PATH });
    return { ok: true, requestId: parsed.data.requestId, automatic: parsed.data.automatic };
  }
  if (answered(r) && r.status === 409) {
    const parsed = blockedSchema.safeParse(r.body);
    if (parsed.success) return { ok: false, blocked: parsed.data.businesses.map((b) => b.name) };
  }
  if (answered(r) && r.status === 401) return { ok: false, error: M.expired, expired: true };
  return common(r);
}
