import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CTASection, PageHero, ctaProps } from "@/components/marketing/ui";
import { findPage, listCategories, listPosts } from "@/lib/cms";
import type { Section } from "@/lib/cms-section";
import { LeadPost, PostRows } from "./PostList";

/** The blog lives only once its index page and at least one article are published. */
export async function loadBlog(page: number) {
  const [index, posts, categories] = await Promise.all([findPage("blog"), listPosts({ page }), listCategories()]);
  if (!index || posts.totalDocs === 0 || page > posts.totalPages) notFound();
  return { index, posts, categories };
}

export async function BlogIndex({ page }: { page: number }) {
  const { index, posts, categories } = await loadBlog(page);
  const { hero, list, cta } = index.blog as unknown as Record<string, Section>;
  // The newest article gets room only on the first page.
  const lead = page === 1 ? posts.docs[0] : null;
  const rest = page === 1 ? posts.docs.slice(1) : posts.docs;
  const href = (n: number) => (n === 1 ? "/blog" : `/blog/page/${n}`);
  return (
    <>
      <PageHero eyebrow={hero.eyebrow ?? undefined} title={hero.title ?? ""} accent={hero.accent ?? undefined} intro={hero.body ?? ""} />

      <section className="section section--white" style={{ paddingTop: 40 }}>
        <div className="container">
          {categories.length > 0 && (
            <nav aria-label="Blog topics" className="mb-10 flex flex-wrap gap-2">
              <Link href="/blog" aria-current="page" className="rounded-full bg-navy px-4 py-2 text-[0.92rem] font-bold text-white">
                All articles
              </Link>
              {categories.map((c) => (
                <Link key={c.id} href={`/blog/category/${c.slug}`} className="rounded-full bg-canvas px-4 py-2 text-[0.92rem] font-bold text-navy ring-1 ring-line ring-inset hover:bg-ice hover:text-cobalt">
                  {c.title}
                </Link>
              ))}
            </nav>
          )}

          {lead && <LeadPost post={lead} />}

          {rest.length > 0 && (
            <div className={lead ? "mt-16" : ""}>
              <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-bold text-navy">{page === 1 ? list.title : `${list.title}, page ${page}`}</h2>
                {list.body && <p className="text-muted">{list.body}</p>}
              </div>
              <PostRows posts={rest} />
            </div>
          )}

          {posts.totalPages > 1 && (
            <nav aria-label="More articles" className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-8">
              {page > 1 ? (
                <Link href={href(page - 1)} rel="prev" className="inline-flex min-h-11 items-center gap-2 font-bold text-cobalt">
                  <ArrowLeft aria-hidden className="size-4" /> Newer articles
                </Link>
              ) : <span />}
              <span className="text-[0.92rem] text-muted">Page {page} of {posts.totalPages}</span>
              {page < posts.totalPages ? (
                <Link href={href(page + 1)} rel="next" className="inline-flex min-h-11 items-center gap-2 font-bold text-cobalt">
                  Older articles <ArrowRight aria-hidden className="size-4" />
                </Link>
              ) : <span />}
            </nav>
          )}
        </div>
      </section>

      {cta?.title && <CTASection {...ctaProps(cta)} />}
    </>
  );
}
