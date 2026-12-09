import Image from "next/image";
import Link from "next/link";
import type { Category, Media, Post } from "@/lib/cms-types";
import { mediaUrl } from "@/lib/media";

export const formatDate = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;

const obj = <T,>(v: unknown): T | null => (v && typeof v === "object" ? (v as T) : null);
export const primaryCategory = (p: Post) => obj<Category>(p.primaryCategory) ?? obj<Category>(p.categories?.[0]);

export function PostMeta({ post, className = "" }: { post: Post; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.92rem] text-muted ${className}`}>
      {post.publishedDate && <time dateTime={post.publishedDate}>{formatDate(post.publishedDate)}</time>}
      {post.publishedDate && post.readingTime ? <span aria-hidden>·</span> : null}
      {post.readingTime ? <span>{post.readingTime} min read</span> : null}
    </p>
  );
}

function Cover({ post, sizes, priority, className = "" }: { post: Post; sizes: string; priority?: boolean; className?: string }) {
  const media = obj<Media>(post.featuredImage);
  const src = mediaUrl(media, "card");
  if (!media || !src)
    return (
      <div aria-hidden className={`grid aspect-[16/10] w-full place-items-center rounded-xl bg-[linear-gradient(135deg,var(--color-ice),#f6f9fe)] ${className}`}>
        <span className="text-[2.4rem] font-bold text-cobalt/30">{post.title.charAt(0)}</span>
      </div>
    );
  return (
    <Image
      src={src}
      alt={media.alt}
      width={media.width ?? 1280}
      height={media.height ?? 800}
      sizes={sizes}
      priority={priority}
      className={`aspect-[16/10] w-full rounded-xl bg-canvas object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none ${className}`}
    />
  );
}

function CategoryLink({ post }: { post: Post }) {
  const category = primaryCategory(post);
  if (!category) return null;
  return (
    <Link href={`/blog/category/${category.slug}`} className="relative z-10 inline-flex min-h-8 items-center rounded-full bg-ice px-3 text-[0.82rem] font-bold text-[#0050d4] hover:bg-cobalt hover:text-white">
      {category.title}
    </Link>
  );
}

/** The newest article, given room on the first page of the blog. */
export function LeadPost({ post, label = "Latest" }: { post: Post; label?: string }) {
  return (
    <article className="group relative grid items-center gap-8 rounded-2xl bg-white p-4 ring-1 ring-line ring-inset sm:p-6 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
      <div className="overflow-hidden rounded-xl">
        <Cover post={post} sizes="(max-width: 1024px) 92vw, 680px" priority />
      </div>
      <div className="pb-2 lg:pr-6">
        <div className="flex flex-wrap items-center gap-3">
          {label && <span className="text-[0.82rem] font-bold tracking-wide text-navy uppercase">{label}</span>}
          <CategoryLink post={post} />
        </div>
        <h2 className="mt-4 text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)] leading-[1.12] font-bold text-navy text-balance">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-cobalt focus-visible:outline-none">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="mt-4 text-lead leading-[1.55] text-muted">{post.excerpt}</p>}
        <PostMeta post={post} className="mt-5" />
      </div>
    </article>
  );
}

/**
 * Article cards: cover image, category, title, the first lines and reading time. The whole card is clickable
 * through the title link (one tab stop per card), and the category stays its own link.
 */
export function PostGrid({ posts, headingLevel = "h3" }: { posts: Post[]; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <ul role="list" className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
      {posts.map((post) => (
        <li key={post.id} className="group relative flex flex-col">
          <div className="overflow-hidden rounded-xl">
            <Cover post={post} sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px" />
          </div>
          <div className="mt-5 flex items-center gap-3">
            <CategoryLink post={post} />
          </div>
          <H className="mt-3 text-[1.3rem] leading-snug font-bold text-navy text-balance">
            <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-cobalt focus-visible:outline-none">
              {post.title}
            </Link>
          </H>
          {post.excerpt && <p className="mt-2 line-clamp-3 text-muted">{post.excerpt}</p>}
          <PostMeta post={post} className="mt-auto pt-4" />
          <span aria-hidden className="pointer-events-none absolute -inset-3 rounded-2xl ring-2 ring-transparent ring-offset-0 group-has-[a:focus-visible]:ring-cobalt" />
        </li>
      ))}
    </ul>
  );
}
