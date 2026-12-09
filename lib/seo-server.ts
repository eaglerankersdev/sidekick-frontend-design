import type { Metadata } from "next";
import { getSettings } from "./cms";
import { mediaUrl } from "./media";
import type { Media } from "./cms-types";
import { pageMetadata, type SeoFields, type SiteDefaults } from "./seo";

/** Site-wide SEO defaults from the CMS (cached; refreshed when Site Settings are saved). */
export async function siteDefaults(kind: "default" | "posts" | "categories" = "default"): Promise<SiteDefaults> {
  const s = await getSettings();
  return {
    siteName: s.siteName ?? "SideKick CRM",
    separator: s.titleSeparator ?? "|",
    template: s.titleTemplates?.[kind] ?? s.titleTemplates?.default ?? "%%title%% %%sep%% %%sitename%%",
    defaultDescription: s.defaultDescription,
    defaultImage: mediaUrl(s.defaultOgImage as Media | null, "hero"),
    siteNoindex: !!s.siteNoindex,
  };
}

/** Metadata for CMS documents that may not have their own SEO title yet. */
export async function seoFor(meta: SeoFields | null | undefined, path: string, fallbackTitle: string, opts: { noindex?: boolean; kind?: "default" | "posts" | "categories" } = {}): Promise<Metadata> {
  return pageMetadata(meta, path, { noindex: opts.noindex, fallbackTitle, defaults: await siteDefaults(opts.kind) });
}
