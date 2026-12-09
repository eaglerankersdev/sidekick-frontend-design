import { draftMode } from "next/headers";
import type { CaseStudy, Category, Feature, Industry, Integration, LandingPage, Navigation, Page, Post, SharedSection, SiteSetting, Testimonial } from "./cms-types";

/**
 * Read-only client for SideKick CMS. Published content is cached under tags the CMS refreshes on publish
 * (see app/api/revalidate). If the CMS is unreachable, Next keeps serving the last good page.
 * In draft mode (editor preview) every read skips the cache and includes drafts.
 */
const CMS_URL = process.env.CMS_URL;
/** Safety net if a refresh signal is ever lost: published content is re-checked at most every 15 minutes. */
const SAFETY_REVALIDATE = 900;

export class CmsUnavailable extends Error {}

async function cms<T>(path: string, params: Record<string, string>, tags: string[]): Promise<T> {
  if (!CMS_URL) throw new CmsUnavailable("CMS_URL is not set.");
  const draft = await isDraft();
  const url = new URL(`/api/${path}`, CMS_URL);
  for (const [k, v] of Object.entries({ depth: "1", ...params, ...(draft ? { draft: "true" } : {}) })) url.searchParams.set(k, v);
  const init: RequestInit & { next?: { tags: string[]; revalidate: number } } = draft
    ? { cache: "no-store", headers: { Authorization: `service-accounts API-Key ${process.env.CMS_PREVIEW_API_KEY ?? ""}` } }
    : { cache: "force-cache", next: { tags: ["cms", ...tags], revalidate: SAFETY_REVALIDATE } };
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new CmsUnavailable(`CMS ${path} answered ${res.status}`);
  return res.json() as Promise<T>;
}

/** Draft preview is per request; at build time (generateStaticParams) there is no request, so published only. */
async function isDraft() {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

type List<T> = { docs: T[] };
const eq = (field: string, value: string) => ({ [`where[${field}][equals]`]: value });

/** One core page by template. Throws if missing: the core pages always exist. */
export async function getPage<K extends NonNullable<Page["template"]>>(template: K) {
  const { docs } = await cms<List<Page>>("pages", { ...eq("template", template), limit: "1" }, [`template:${template}`, "pages"]);
  if (!docs[0]) throw new CmsUnavailable(`Core page ${template} is missing.`);
  return docs[0] as Page & Required<Pick<Page, K & keyof Page>>;
}

export async function getLegalPage(path: string) {
  const { docs } = await cms<List<Page>>("pages", { ...eq("path", path), limit: "1" }, [`path:${path}`]);
  return docs[0] ?? null;
}

export const listIndustries = async () =>
  (await cms<List<Industry>>("industries", { sort: "order", limit: "100" }, ["industries"])).docs;

export async function getIndustry(slug: string) {
  const { docs } = await cms<List<Industry>>("industries", { ...eq("slug", slug), limit: "1" }, [`path:/industries/${slug}`]);
  return docs[0] ?? null;
}

export const listFeatures = async () => (await cms<List<Feature>>("features", { sort: "order", limit: "100" }, ["features"])).docs;

export async function getFeature(slug: string) {
  const { docs } = await cms<List<Feature>>("features", { ...eq("slug", slug), limit: "1" }, [`path:/features/${slug}`]);
  return docs[0] ?? null;
}

export const listIntegrations = async () =>
  (await cms<List<Integration>>("integrations", { sort: "order", limit: "100" }, ["integrations"])).docs;

export async function getIntegration(slug: string) {
  const { docs } = await cms<List<Integration>>("integrations", { ...eq("slug", slug), ...eq("hasPage", "true"), limit: "1" }, [`path:/integrations/${slug}`]);
  return docs[0] ?? null;
}

export async function getLandingPage(path: string) {
  const { docs } = await cms<List<LandingPage>>("landing-pages", { ...eq("path", path), limit: "1", depth: "2" }, [`path:${path}`]);
  return docs[0] ?? null;
}

export const listTestimonials = async () =>
  (await cms<List<Testimonial>>("testimonials", { sort: "order", limit: "20" }, ["testimonials"])).docs;

export const getNavigation = () => cms<Navigation>("globals/navigation", { depth: "0" }, ["nav"]);
export const getShared = () => cms<SharedSection>("globals/shared-sections", { depth: "0" }, ["shared"]);

type Paged<T> = { docs: T[]; totalPages: number; page: number; totalDocs: number };
export const POSTS_PER_PAGE = 12;

export async function listPosts(opts: { page?: number; category?: string | number; limit?: number } = {}) {
  const params: Record<string, string> = { sort: "-publishedDate", limit: String(opts.limit ?? POSTS_PER_PAGE), page: String(opts.page ?? 1) };
  if (opts.category) params["where[categories][in]"] = String(opts.category);
  return cms<Paged<Post>>("posts", params, ["blog"]);
}

export async function getPost(slug: string) {
  const { docs } = await cms<List<Post>>("posts", { ...eq("slug", slug), limit: "1", depth: "2" }, [`path:/blog/${slug}`, "blog"]);
  return docs[0] ?? null;
}

export const listCategories = async () => (await cms<List<Category>>("categories", { sort: "order", limit: "100" }, ["blog"])).docs;

/** Categories shown as blog tabs: switched on by the team and used by at least one published article. */
export async function blogTopics() {
  const [categories, posts] = await Promise.all([
    listCategories(),
    cms<List<Post>>("posts", { limit: "500", depth: "0", "select[categories]": "true" }, ["blog"]),
  ]);
  const used = new Set(posts.docs.flatMap((p) => (p.categories ?? []).map((c) => String(typeof c === "object" && c ? c.id : c))));
  return categories.filter((c) => c.showInNav !== false && used.has(String(c.id)));
}

export async function getCategory(slug: string) {
  const { docs } = await cms<List<Category>>("categories", { ...eq("slug", slug), limit: "1" }, [`path:/blog/category/${slug}`, "blog"]);
  return docs[0] ?? null;
}

export const listCaseStudies = async () => (await cms<List<CaseStudy>>("case-studies", { sort: "-createdAt", limit: "100" }, ["case-studies"])).docs;

export async function getCaseStudy(slug: string) {
  const { docs } = await cms<List<CaseStudy>>("case-studies", { ...eq("slug", slug), limit: "1", depth: "2" }, [`path:/case-studies/${slug}`]);
  return docs[0] ?? null;
}

/** An optional index page (blog, case studies) that exists only once the team publishes it. */
export async function findPage<K extends NonNullable<Page["template"]>>(template: K) {
  const { docs } = await cms<List<Page>>("pages", { ...eq("template", template), limit: "1" }, [`template:${template}`, "pages"]);
  return docs[0] ?? null;
}

/** All published landing-page addresses, cached as one list so unknown URLs never hit the CMS one by one. */
export async function landingPaths() {
  const { docs } = await cms<List<{ path: string }>>("landing-pages", { limit: "1000", depth: "0", "select[path]": "true" }, ["landing-pages"]);
  return new Set(docs.map((d) => d.path));
}

type Redirect = { from: string; to?: string | null; type: string };
/** All redirects as one cached list (refreshed by the CMS on every redirect change). */
export async function redirectMap() {
  const { docs } = await cms<List<Redirect>>("redirects", { limit: "5000", depth: "0", pagination: "false" }, ["redirects"]);
  return new Map(docs.map((r) => [r.from, r]));
}

export const getSettings = () => cms<SiteSetting>("globals/site-settings", { depth: "1" }, ["settings"]);

type SitemapDoc = { id: number | string; categories?: (number | string)[] | null; slug?: string; path?: string; template?: string; updatedAt: string; updatedDate?: string | null; publishedDate?: string | null; hasPage?: boolean | null; noindex?: boolean | null; legal?: { approvalReference?: string | null } | null; meta?: { noindex?: boolean | null; excludeFromSitemap?: boolean | null } | null };
/** Published documents of a collection with only the fields the sitemap needs. */
export async function sitemapDocs(collection: string) {
  const select = ["slug", "path", "template", "categories", "updatedAt", "updatedDate", "publishedDate", "hasPage", "noindex", "legal", "meta"];
  const params: Record<string, string> = { limit: "5000", depth: "0", pagination: "false" };
  select.forEach((f) => (params[`select[${f}]`] = "true"));
  return (await cms<List<SitemapDoc>>(collection, params, [collection, "sitemap"])).docs;
}
