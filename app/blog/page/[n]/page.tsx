import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { findPage } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ n: string }> };
const pageNumber = (n: string) => (/^[1-9]\d{0,3}$/.test(n) ? Number(n) : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = pageNumber((await params).n);
  const page = await findPage("blog");
  if (!page || !n) return {};
  const meta = pageMetadata(page.meta, `/blog/page/${n}`);
  return { ...meta, title: `${page.meta?.title ?? "Blog"} – Page ${n}` };
}

export default async function Page({ params }: Props) {
  const n = pageNumber((await params).n);
  if (!n) notFound();
  if (n === 1) permanentRedirect("/blog");
  return <BlogIndex page={n} />;
}
