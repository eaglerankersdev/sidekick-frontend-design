import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/cms";
import { SITE_URL, isProductionSite } from "@/lib/seo";

/** Previews, local builds and the owner's site-wide switch block all crawling; production allows content only. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSettings().catch(() => null);
  if (!isProductionSite() || settings?.siteNoindex) return { rules: [{ userAgent: "*", disallow: "/" }] };
  const extra = settings?.robotsRules ?? [];
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", ...extra.filter((r) => r.rule === "Allow").map((r) => r.path)],
        disallow: ["/api/", "/checkout", "/preview", ...extra.filter((r) => r.rule === "Disallow").map((r) => r.path)],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
