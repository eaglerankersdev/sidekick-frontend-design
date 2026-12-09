import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PostRows } from "@/components/blog/PostList";
import { Breadcrumbs } from "@/components/marketing/ui";
import { findPage, getAuthor, listPosts } from "@/lib/cms";
import type { Media } from "@/lib/cms-types";
import { absolute, breadcrumbList, JsonLd } from "@/lib/jsonld";
import { mediaUrl } from "@/lib/media";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await getAuthor((await params).slug);
  if (!author) return {};
  return seoFor({ ...author.meta, description: author.meta?.description ?? author.bio }, `/blog/author/${author.slug}`, author.name, { kind: "posts" });
}

export default async function AuthorPage({ params }: Props) {
  const author = await getAuthor((await params).slug);
  const index = await findPage("blog");
  if (!author || !index) notFound();
  const posts = await listPosts({ author: author.id, limit: 48 });
  if (posts.totalDocs === 0) notFound();
  const photo = typeof author.photo === "object" ? (author.photo as Media) : null;
  const src = mediaUrl(photo, "card");
  const profiles = (author.profiles ?? []).map((p) => p.url);
  return (
    <>
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: { "@type": "Person", name: author.name, jobTitle: author.jobTitle ?? undefined, description: author.bio, url: absolute(`/blog/author/${author.slug}`), sameAs: profiles.length ? profiles : undefined } },
          breadcrumbList([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: author.name, path: `/blog/author/${author.slug}` }]),
        ]}
      />
      <section className="container pt-6">
        <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: author.name }]} />
        <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-center">
          {photo && src ? (
            <Image src={src} alt={photo.alt} width={160} height={160} priority className="size-40 shrink-0 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="grid size-40 shrink-0 place-items-center rounded-full bg-ice text-5xl font-bold text-cobalt">{author.name.charAt(0)}</span>
          )}
          <div className="max-w-[62ch]">
            <h1 className="text-h1 leading-[1.06] font-bold text-navy">{author.name}</h1>
            {author.jobTitle && <p className="mt-2 text-lead text-muted">{author.jobTitle}</p>}
            <p className="mt-4">{author.bio}</p>
            {profiles.length > 0 && (
              <ul role="list" className="mt-4 flex flex-wrap gap-4">
                {profiles.map((url) => (
                  <li key={url}>
                    <a href={url} rel="me noopener" className="font-bold text-cobalt hover:underline">{new URL(url).hostname.replace(/^www\./, "")}</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
      <section className="section section--white" style={{ paddingTop: 40 }} aria-labelledby="by-author">
        <div className="container">
          <h2 id="by-author" className="text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-bold text-navy">Articles by {author.name}</h2>
          <PostRows posts={posts.docs} />
        </div>
      </section>
    </>
  );
}
