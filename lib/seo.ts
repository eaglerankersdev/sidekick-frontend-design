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

/** Only the production deployment may be indexed; previews and local builds never are. */
export const isProductionSite = () => process.env.VERCEL_ENV === "production" && !!process.env.NEXT_PUBLIC_SITE_URL;

export type SeoFields = {
  title?: string | null;
  description?: string | null;
  image?: unknown;
  canonical?: string | null;
  noindex?: boolean | null;
  nofollow?: boolean | null;
  noarchive?: boolean | null;
  nosnippet?: boolean | null;
  maxImagePreview?: "large" | "standard" | "none" | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterCard?: "summary_large_image" | "summary" | null;
};

export type SiteDefaults = { siteName: string; separator: string; template: string; defaultDescription?: string | null; defaultImage?: string; siteNoindex?: boolean };

const imageUrl = (image: unknown) =>
  image && typeof image === "object" && "url" in image && typeof (image as { url?: unknown }).url === "string" ? (image as { url: string }).url : undefined;

export const applyTemplate = (template: string, title: string, d: Pick<SiteDefaults, "siteName" | "separator">) =>
  template.replace(/%%title%%/g, title).replace(/%%sitename%%/g, d.siteName).replace(/%%sep%%/g, d.separator).replace(/%%\w+%%/g, "").replace(/\s+/g, " ").trim();

/**
 * Page metadata from the CMS SEO fields. Falls back to the title template and site defaults, points to the
 * page's own canonical address unless an SEO Manager set an override, and adds robots directives.
 */
export function pageMetadata(meta: SeoFields | null | undefined, path: string, opts: { noindex?: boolean; fallbackTitle?: string; defaults?: SiteDefaults } = {}): Metadata {
  const d = opts.defaults;
  const title = meta?.title ?? (opts.fallbackTitle && d ? applyTemplate(d.template, opts.fallbackTitle, d) : opts.fallbackTitle);
  const description = meta?.description ?? d?.defaultDescription ?? undefined;
  const image = imageUrl(meta?.image) ?? d?.defaultImage;
  const noindex = !!(opts.noindex || meta?.noindex || d?.siteNoindex);
  const robotsNeeded = noindex || meta?.nofollow || meta?.noarchive || meta?.nosnippet || (meta?.maxImagePreview && meta.maxImagePreview !== "large");
  return {
    title: title ?? undefined,
    description,
    alternates: { canonical: meta?.canonical || path },
    ...(robotsNeeded
      ? {
          robots: {
            index: !noindex,
            follow: !meta?.nofollow,
            ...(meta?.noarchive ? { noarchive: true } : {}),
            ...(meta?.nosnippet ? { nosnippet: true } : {}),
            ...(meta?.maxImagePreview && meta.maxImagePreview !== "large" ? { "max-image-preview": meta.maxImagePreview } : {}),
          },
        }
      : {}),
    ...(meta?.ogTitle || meta?.ogDescription || image
      ? {
          openGraph: {
            type: "website",
            siteName: d?.siteName ?? "SideKick CRM",
            url: path,
            title: meta?.ogTitle ?? title ?? undefined,
            description: meta?.ogDescription ?? description ?? undefined,
            ...(image ? { images: [{ url: image }] } : {}),
          },
        }
      : {}),
    ...(meta?.twitterTitle || meta?.twitterDescription || image
      ? {
          twitter: {
            card: meta?.twitterCard ?? "summary_large_image",
            title: meta?.twitterTitle ?? meta?.ogTitle ?? title ?? undefined,
            description: meta?.twitterDescription ?? meta?.ogDescription ?? description ?? undefined,
            ...(image ? { images: [image] } : {}),
          },
        }
      : {}),
  };
}
