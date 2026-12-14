import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CTASection, PageHero, ctaProps } from "@/components/marketing/ui";
import { blogTopics, findPage, getShared, listPosts } from "@/lib/cms";
import type { Section } from "@/lib/cms-section";
import { BlogTopics } from "./BlogTopics";
import { LeadPost, PostGrid } from "./PostList";
import { PageSchema } from "@/lib/jsonld";

/** The blog lives only once its index page and at least one article are published. */
export async function loadBlog(page: number) {
  const [index, posts, topics, shared] = await Promise.all([findPage("blog"), listPosts({ page }), blogTopics(), getShared().catch(() => null)]);
  if (!index || posts.totalDocs === 0 || page > posts.totalPages) notFound();
  return { index, posts, topics, labels: shared?.labels };
}

export function Pager({ page, totalPages, href }: { page: number; totalPages: number; href: (n: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="More articles" className="mt-14 flex items-center justify-between gap-4 border-t border-line pt-8">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className="inline-flex min-h-11 items-center gap-2 font-bold text-cobalt">
          <ArrowLeft aria-hidden className="size-4" /> Newer articles
        </Link>
      ) : (
        <span />
      )}
      <span className="text-[0.92rem] text-muted tabular-nums">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className="inline-flex min-h-11 items-center gap-2 font-bold text-cobalt">
          Older articles <ArrowRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

export async function BlogIndex({ page }: { page: number }) {
  const { index, posts, topics, labels } = await loadBlog(page);
  const { hero, list, cta } = index.blog as unknown as Record<string, Section>;
  // The newest article gets room only on the first page.
  const lead = page === 1 ? posts.docs[0] : null;
  const rest = page === 1 ? posts.docs.slice(1) : posts.docs;
  return (
    <>
      <PageSchema meta={index.meta} path={page === 1 ? "/blog" : `/blog/page/${page}`} name={index.title} />
      <PageHero eyebrow={hero.eyebrow ?? undefined} title={hero.title ?? ""} accent={hero.accent ?? undefined} intro={hero.body ?? ""} />
      <BlogTopics categories={topics} active={null} allLabel={labels?.blogAll ?? undefined} />

      <section className="section section--white" style={{ paddingTop: 40 }}>
        <div className="container">
          {lead && <LeadPost post={lead} label={labels?.blogLatest ?? undefined} />}

          {rest.length > 0 && (
            <div className={lead ? "mt-16" : ""}>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-bold text-navy">{page === 1 ? list.title : `${list.title}, page ${page}`}</h2>
                {list.body && <p className="max-w-[52ch] text-muted">{list.body}</p>}
              </div>
              <PostGrid posts={rest} />
            </div>
          )}

          <Pager page={page} totalPages={posts.totalPages} href={(n) => (n === 1 ? "/blog" : `/blog/page/${n}`)} />
        </div>
      </section>

      {cta?.title && <CTASection {...ctaProps(cta)} />}
    </>
  );
}
