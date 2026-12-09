import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { authorsOf, formatDate, PostMeta, PostRows, primaryCategory } from "@/components/blog/PostList";
import { Breadcrumbs, CTASection, FAQ, ctaProps } from "@/components/marketing/ui";
import { findPage, getPost, listPosts } from "@/lib/cms";
import type { Section } from "@/lib/cms-section";
import type { Media, Post, Tag } from "@/lib/cms-types";
import { absolute, breadcrumbList, faqPage, JsonLd } from "@/lib/jsonld";
import { mediaUrl } from "@/lib/media";
import { outline, RichText } from "@/lib/richtext";
import { resolveMissing } from "@/lib/missing";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    return (await listPosts({ limit: 200 })).docs.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const meta = await seoFor({ ...post.meta, description: post.meta?.description ?? post.excerpt }, `/blog/${post.slug}`, post.title, { kind: "posts" });
  const image = mediaUrl(post.featuredImage as Media, "feature");
  return {
    ...meta,
    openGraph: {
      type: "article",
      title: post.meta?.ogTitle ?? (meta.title as string | undefined) ?? post.title,
      description: post.meta?.ogDescription ?? post.meta?.description ?? post.excerpt,
      publishedTime: post.publishedDate ?? undefined,
      modifiedTime: post.updatedDate ?? post.publishedDate ?? undefined,
      authors: authorsOf(post).map((a) => a.name),
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

async function related(post: Post) {
  const picked = (post.relatedPosts ?? []).filter((p): p is Post => typeof p === "object" && p !== null);
  if (picked.length) return picked.slice(0, 3);
  const category = primaryCategory(post);
  const pool = (await listPosts({ category: category?.id, limit: 4 })).docs;
  return pool.filter((p) => p.id !== post.id).slice(0, 3);
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  const index = await findPage("blog");
  if (!post || !index) return resolveMissing(`/blog/${slug}`);
  const category = primaryCategory(post);
  const authors = authorsOf(post);
  const toc = outline(post.content as never);
  const image = typeof post.featuredImage === "object" ? (post.featuredImage as Media) : null;
  const imageSrc = mediaUrl(image, "hero");
  const more = await related(post);
  const faqs = (post.faqs ?? []).map(({ q, a }) => ({ q, a }));
  const tags = (post.tags ?? []).filter((t): t is Tag => typeof t === "object" && t !== null);
  const cta = (post.cta?.title ? post.cta : (index.blog as unknown as { cta?: Section })?.cta) as Section | undefined;
  const crumbs = [{ name: "Blog", path: "/blog" }, ...(category ? [{ name: category.title, path: `/blog/category/${category.slug}` }] : []), { name: post.title, path: `/blog/${post.slug}` }];

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            mainEntityOfPage: absolute(`/blog/${post.slug}`),
            ...(imageSrc ? { image: [imageSrc] } : {}),
            datePublished: post.publishedDate,
            dateModified: post.updatedDate ?? post.publishedDate,
            author: authors.map((a) => ({ "@type": "Person", name: a.name, url: absolute(`/blog/author/${a.slug}`) })),
            publisher: { "@type": "Organization", name: "SideKick CRM", logo: { "@type": "ImageObject", url: absolute("/brand/sidekick-crm-logo.png") } },
          },
          breadcrumbList([{ name: "Home", path: "/" }, ...crumbs]),
          ...(faqs.length ? [faqPage(faqs)] : []),
        ]}
      />
      <article>
        <header className="container pt-6">
          <Breadcrumbs items={crumbs.map((c, i) => ({ label: c.name, href: i < crumbs.length - 1 ? c.path : undefined }))} />
          <div className="mt-8 max-w-[880px]">
            {category && (
              <Link href={`/blog/category/${category.slug}`} className="font-bold text-cobalt hover:underline">
                {category.title}
              </Link>
            )}
            <h1 className="mt-3 text-h1 leading-[1.06] font-bold text-navy text-balance">{post.title}</h1>
            <p className="mt-5 max-w-[62ch] text-lead leading-[1.55] text-muted">{post.excerpt}</p>
            <PostMeta post={post} className="mt-6" />
            {post.updatedDate && (
              <p className="mt-1 text-[0.92rem] text-muted">
                Updated <time dateTime={post.updatedDate}>{formatDate(post.updatedDate)}</time>
              </p>
            )}
          </div>
          {image && imageSrc && (
            <Image
              src={imageSrc}
              alt={image.alt}
              width={image.width ?? 1920}
              height={image.height ?? 1080}
              priority
              sizes="(max-width: 1240px) 92vw, 1180px"
              className="mt-10 aspect-[2/1] w-full rounded-xl bg-canvas object-cover"
            />
          )}
        </header>

        <div className="container mt-12 grid gap-12 pb-(--section-y) lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16">
          <div className="min-w-0">
            {toc.length > 2 && (
              <details className="mb-8 rounded-lg bg-canvas p-4 lg:hidden">
                <summary className="cursor-pointer font-bold text-navy">On this page</summary>
                <ol className="mt-3 grid list-none gap-2 pl-0">
                  {toc.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
                      <a href={`#${h.id}`} className="text-cobalt hover:underline">{h.text}</a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <RichText data={post.content as never} className="max-w-[70ch] text-[1.075rem] leading-[1.75]" />

            {tags.length > 0 && (
              <p className="mt-10 max-w-[70ch] text-[0.95rem] text-muted">
                <span className="font-bold text-navy">Tagged:</span> {tags.map((t) => t.title).join(", ")}
              </p>
            )}

            {authors.map((a) => {
              const photo = typeof a.photo === "object" ? (a.photo as Media) : null;
              const src = mediaUrl(photo, "thumbnail");
              return (
                <aside key={a.id} aria-label={`About ${a.name}`} className="mt-10 flex max-w-[70ch] gap-5 rounded-xl bg-canvas p-6">
                  {photo && src ? (
                    <Image src={src} alt={photo.alt} width={72} height={72} className="size-[72px] shrink-0 rounded-full object-cover" />
                  ) : (
                    <span aria-hidden className="grid size-[72px] shrink-0 place-items-center rounded-full bg-ice text-2xl font-bold text-cobalt">{a.name.charAt(0)}</span>
                  )}
                  <div>
                    <p className="font-bold text-navy">{a.name}</p>
                    {a.jobTitle && <p className="text-[0.92rem] text-muted">{a.jobTitle}</p>}
                    <p className="mt-2 text-[0.98rem]">{a.bio}</p>
                    <Link href={`/blog/author/${a.slug}`} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-bold text-cobalt hover:underline">
                      More from {a.name} <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  </div>
                </aside>
              );
            })}
          </div>

          {toc.length > 2 && (
            <nav aria-label="On this page" className="hidden lg:block">
              <div className="sticky top-[calc(var(--header-h)+32px)]">
                <p className="font-bold text-navy">On this page</p>
                <ol className="mt-3 grid list-none gap-1 border-l border-line pl-0">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className={`-ml-px block border-l border-transparent py-1.5 text-[0.92rem] text-muted hover:border-cobalt hover:text-cobalt ${h.level === 3 ? "pl-7" : "pl-4"}`}>
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}
        </div>
      </article>

      {faqs.length > 0 && <FAQ items={faqs} title={post.faqTitle ?? undefined} />}

      {more.length > 0 && (
        <section className="section" aria-labelledby="related-heading">
          <div className="container">
            <h2 id="related-heading" className="text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-bold text-navy">Related articles</h2>
            <PostRows posts={more} />
          </div>
        </section>
      )}

      {cta?.title && <CTASection {...ctaProps(cta)} />}
    </>
  );
}
