import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostRows } from "@/components/blog/PostList";
import { PageHero } from "@/components/marketing/ui";
import { findPage, getCategory, listPosts } from "@/lib/cms";
import { breadcrumbList, JsonLd } from "@/lib/jsonld";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return {};
  return seoFor({ ...category.meta, description: category.meta?.description ?? category.description }, `/blog/category/${category.slug}`, category.title, { noindex: !!category.noindex, kind: "categories" });
}

export default async function CategoryPage({ params }: Props) {
  const category = await getCategory((await params).slug);
  const index = await findPage("blog");
  if (!category || !index) notFound();
  const posts = await listPosts({ category: category.id, limit: 48 });
  if (posts.totalDocs === 0) notFound();
  return (
    <>
      <JsonLd data={breadcrumbList([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: category.title, path: `/blog/category/${category.slug}` }])} />
      <PageHero breadcrumbs={[{ label: "Blog", href: "/blog" }, { label: category.title }]} title={category.title} intro={category.description ?? ""} />
      <section className="section section--white" style={{ paddingTop: 24 }}>
        <div className="container">
          <PostRows posts={posts.docs} headingLevel="h2" />
        </div>
      </section>
    </>
  );
}
