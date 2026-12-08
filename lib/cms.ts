import { draftMode } from "next/headers";
import type { Feature, Industry, Integration, LandingPage, Navigation, Page, SharedSection, Testimonial } from "./cms-types";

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
