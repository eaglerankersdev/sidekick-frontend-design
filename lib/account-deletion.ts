import { z } from "zod";

/**
 * Account deletion from the public site (P5-08), for someone who cannot sign in. The emailed code proves the address; the
 * account token lives only in an httpOnly cookie on /delete-account. The browser never sees it.
 */
export const DELETE_COOKIE = "sk_delete";
export const DELETE_COOKIE_PATH = "/delete-account";
export const DELETE_COOKIE_MAX_AGE = 30 * 60;

/** The exact words the API requires (same as in the CRM). */
export const DELETION_CONFIRMATION = "DELETE MY ACCOUNT";

/** POST /v1/public/account-deletion → 202. */
export const acceptedSchema = z.object({
  requestId: z.string().min(1).max(64),
  status: z.string(),
  automatic: z.boolean(),
});
/** 409 OWNER_TRANSFER_REQUIRED. */
export const blockedSchema = z.object({
  code: z.literal("OWNER_TRANSFER_REQUIRED"),
  businesses: z.array(z.object({ name: z.string().min(1).max(200) })).min(1),
});

export const DELETE_MESSAGES = {
  email: "Please enter the email you use to sign in to SideKick.",
  code: "Enter the 6-digit code from the email.",
  codeInvalid: "That code isn't right or has expired. Check the email, or send a new code.",
  confirmation: `Type ${DELETION_CONFIRMATION} exactly as shown.`,
  rateLimited: "Too many tries in a short time. Please wait a few minutes and try again.",
  expired: "Your verification has expired. Enter your email again to get a new code.",
  unavailable: "Account deletion from the website isn't available right now. Sign in and use Account › Privacy & my data, or contact us.",
  failed: "Something went wrong on our side. Nothing was deleted. Please try again in a moment.",
};
