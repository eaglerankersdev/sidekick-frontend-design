import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { findPage } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const page = await findPage("blog");
  return page ? { ...pageMetadata(page.meta, "/blog"), alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } } } : {};
}

export default function Page() {
  return <BlogIndex page={1} />;
}
