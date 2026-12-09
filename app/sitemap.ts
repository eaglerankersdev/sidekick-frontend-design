import type { MetadataRoute } from "next";
import { sitemapDocs } from "@/lib/cms";
import { SITE_URL } from "@/lib/seo";

/**
 * Every published, indexable page with its real last-modified date. Pages marked noindex or "leave out of the
 * sitemap", unapproved legal pages, and empty blog/case-study sections are left out.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, industries, features, integrations, landing, posts, cases, categories, authors] = await Promise.all(
    ["pages", "industries", "features", "integrations", "landing-pages", "posts", "case-studies", "categories", "authors"].map(sitemapDocs),
  );
  const indexable = (d: { meta?: { noindex?: boolean | null; excludeFromSitemap?: boolean | null } | null }) => !d.meta?.noindex && !d.meta?.excludeFromSitemap;
  const entry = (path: string, modified: string, priority = 0.7) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, lastModified: new Date(modified), priority });
  const out: MetadataRoute.Sitemap = [];

  for (const p of pages.filter(indexable)) {
    if (p.template === "legal" && !p.legal?.approvalReference) continue;
    if (p.template === "blog" && posts.length === 0) continue;
    if (p.template === "caseStudies" && cases.length === 0) continue;
    if (p.path) out.push(entry(p.path, p.updatedAt, p.path === "/" ? 1 : 0.8));
  }
  for (const d of industries.filter(indexable)) out.push(entry(`/industries/${d.slug}`, d.updatedAt));
  for (const d of features.filter(indexable)) out.push(entry(`/features/${d.slug}`, d.updatedAt));
  for (const d of integrations.filter((d) => d.hasPage && d.slug !== "mcp" && indexable(d))) out.push(entry(`/integrations/${d.slug}`, d.updatedAt));
  for (const d of landing.filter(indexable)) if (d.path) out.push(entry(d.path, d.updatedAt));
  for (const d of posts.filter(indexable)) out.push(entry(`/blog/${d.slug}`, d.updatedDate ?? d.publishedDate ?? d.updatedAt, 0.6));
  for (const d of cases.filter(indexable)) out.push(entry(`/case-studies/${d.slug}`, d.updatedAt, 0.6));
  // Archive pages exist only while they list at least one published article.
  const usedCategories = new Set(posts.flatMap((p) => (p.categories ?? []).map(String)));
  const usedAuthors = new Set(posts.flatMap((p) => (p.authors ?? []).map(String)));
  for (const d of categories.filter((c) => usedCategories.has(String(c.id)) && !c.noindex && indexable(c))) out.push(entry(`/blog/category/${d.slug}`, d.updatedAt, 0.4));
  for (const d of authors.filter((a) => usedAuthors.has(String(a.id)) && indexable(a))) out.push(entry(`/blog/author/${d.slug}`, d.updatedAt, 0.3));
  return out;
}
