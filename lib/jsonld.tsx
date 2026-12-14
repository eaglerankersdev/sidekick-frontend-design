import { SITE_URL } from "./seo";

/** Structured data for the visible content. `<` is escaped so text can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

export const breadcrumbList = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
});

export const faqPage = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** The SEO fields that change structured data. Set in the CMS SEO tab. */
type PageSeo = { title?: string | null; description?: string | null; breadcrumbTitle?: string | null; schemaType?: string | null } | null | undefined;

const ARTICLE_TYPES = new Set(["Article", "NewsArticle"]);

/** The last breadcrumb: the CMS "Breadcrumb title" when set, otherwise the page name. */
export const crumbName = (meta: PageSeo, fallback: string) => meta?.breadcrumbTitle?.trim() || fallback;

/** Article type for blog posts: Article or News article when chosen in the CMS, otherwise BlogPosting. */
export const articleType = (meta: PageSeo) => (meta?.schemaType && ARTICLE_TYPES.has(meta.schemaType) ? meta.schemaType : "BlogPosting");

/**
 * The page type an SEO Manager picked under "Page type for search engines". "Automatic" adds nothing, so the
 * page keeps only its coded structured data (breadcrumbs, FAQ, organization).
 */
export function PageSchema({ meta, path, name }: { meta: PageSeo; path: string; name: string }) {
  const type = meta?.schemaType;
  if (!type || type === "auto") return null;
  const title = meta?.title?.trim() || name;
  const description = meta?.description?.trim();
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": type,
        ...(ARTICLE_TYPES.has(type) ? { headline: title, mainEntityOfPage: absolute(path) } : { name: title, url: absolute(path) }),
        ...(description ? { description } : {}),
      }}
    />
  );
}
