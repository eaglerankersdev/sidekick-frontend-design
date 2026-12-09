import { findPage, listPosts } from "@/lib/cms";
import { SITE_URL } from "@/lib/seo";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 feed of the latest published articles. */
export async function GET() {
  const [index, posts] = await Promise.all([findPage("blog"), listPosts({ limit: 30 })]);
  if (!index || posts.totalDocs === 0) return new Response("Not found", { status: 404 });
  const items = posts.docs
    .map((p) => {
      const url = `${SITE_URL}/blog/${p.slug}`;
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${esc(p.excerpt ?? "")}</description>${p.publishedDate ? `<pubDate>${new Date(p.publishedDate).toUTCString()}</pubDate>` : ""}</item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(index.meta?.title ?? "SideKick CRM Blog")}</title><link>${SITE_URL}/blog</link><atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml"/><description>${esc(index.meta?.description ?? "")}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=300, s-maxage=300" } });
}
