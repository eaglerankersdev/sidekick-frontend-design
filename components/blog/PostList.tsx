import Image from "next/image";
import Link from "next/link";
import type { Author, Category, Media, Post } from "@/lib/cms-types";
import { mediaUrl } from "@/lib/media";

export const formatDate = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;

const obj = <T,>(v: unknown): T | null => (v && typeof v === "object" ? (v as T) : null);
export const authorsOf = (p: Post) => (p.authors ?? []).map((a) => obj<Author>(a)).filter((a): a is Author => !!a);
export const primaryCategory = (p: Post) => obj<Category>(p.primaryCategory) ?? obj<Category>(p.categories?.[0]);

export function PostMeta({ post, className = "" }: { post: Post; className?: string }) {
  const authors = authorsOf(post);
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.92rem] text-muted ${className}`}>
      {authors.length > 0 && <span className="font-semibold text-navy">{authors.map((a) => a.name).join(", ")}</span>}
      {authors.length > 0 && <span aria-hidden>·</span>}
      {post.publishedDate && <time dateTime={post.publishedDate}>{formatDate(post.publishedDate)}</time>}
      {post.readingTime ? (
        <>
          <span aria-hidden>·</span>
          <span>{post.readingTime} min read</span>
        </>
      ) : null}
    </p>
  );
}

function Thumb({ post, sizes, priority }: { post: Post; sizes: string; priority?: boolean }) {
  const media = obj<Media>(post.featuredImage);
  const src = mediaUrl(media, "card");
  if (!media || !src) return <div aria-hidden className="aspect-[16/10] w-full rounded-lg bg-ice" />;
  return (
    <Image
      src={src}
      alt={media.alt}
      width={media.width ?? 1280}
      height={media.height ?? 800}
      sizes={sizes}
      priority={priority}
      className="aspect-[16/10] w-full rounded-lg bg-canvas object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
    />
  );
}

/** The newest article, given room on the first page of the blog. */
export function LeadPost({ post }: { post: Post }) {
  const category = primaryCategory(post);
  return (
    <article className="group grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <Link href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-lg">
        <Thumb post={post} sizes="(max-width: 1024px) 92vw, 640px" priority />
      </Link>
      <div>
        {category && (
          <Link href={`/blog/category/${category.slug}`} className="text-[0.92rem] font-bold text-cobalt hover:underline">
            {category.title}
          </Link>
        )}
        <h2 className="mt-3 text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)] leading-[1.12] font-bold text-navy text-balance">
          <Link href={`/blog/${post.slug}`} className="hover:text-cobalt">
            {post.title}
          </Link>
        </h2>
        <p className="mt-4 text-lead leading-[1.55] text-muted">{post.excerpt}</p>
        <PostMeta post={post} className="mt-5" />
      </div>
    </article>
  );
}

/** Editorial rows: image, title, excerpt and meta. Titles are real links for crawlers and keyboards. */
export function PostRows({ posts, headingLevel = "h3" }: { posts: Post[]; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <ul role="list" className="grid">
      {posts.map((post) => {
        const category = primaryCategory(post);
        return (
          <li key={post.id} className="group grid gap-5 border-t border-line py-8 sm:grid-cols-[240px_1fr] sm:gap-8">
            <Link href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-lg">
              <Thumb post={post} sizes="(max-width: 640px) 92vw, 240px" />
            </Link>
            <div className="min-w-0">
              {category && (
                <Link href={`/blog/category/${category.slug}`} className="text-[0.9rem] font-bold text-cobalt hover:underline">
                  {category.title}
                </Link>
              )}
              <H className="mt-2 text-[1.35rem] leading-snug font-bold text-navy text-balance">
                <Link href={`/blog/${post.slug}`} className="hover:text-cobalt">
                  {post.title}
                </Link>
              </H>
              <p className="mt-2 max-w-[62ch] text-muted">{post.excerpt}</p>
              <PostMeta post={post} className="mt-3" />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
