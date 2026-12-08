import type { Metadata } from "next";

/**
 * The canonical origin. Production must set NEXT_PUBLIC_SITE_URL (https://sidekickgrp.com); previews and local
 * builds fall back to their own address and are never indexable (see app/robots.ts).
 */
export const SITE_URL = (() => {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production") throw new Error("NEXT_PUBLIC_SITE_URL must be set in production.");
  return process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
})();

/** Only the production deployment on the real domain may be indexed. */
export const isIndexable = () => process.env.VERCEL_ENV === "production" && SITE_URL === process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export type SeoFields = {
  title?: string | null;
  description?: string | null;
  image?: unknown;
};

const imageUrl = (image: unknown) =>
  image && typeof image === "object" && "url" in image && typeof (image as { url?: unknown }).url === "string" ? (image as { url: string }).url : undefined;

/** Page metadata from the CMS SEO fields, with the page's own canonical address. */
export function pageMetadata(meta: SeoFields | null | undefined, path: string, opts: { noindex?: boolean } = {}): Metadata {
  const image = imageUrl(meta?.image);
  return {
    title: meta?.title ?? undefined,
    description: meta?.description ?? undefined,
    alternates: { canonical: path },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
    ...(image ? { openGraph: { images: [{ url: image }] }, twitter: { card: "summary_large_image", images: [image] } } : {}),
  };
}
