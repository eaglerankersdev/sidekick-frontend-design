import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndustryPage } from "@/components/marketing/IndustryPage";
import { getIndustry, listIndustries } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await listIndustries()).map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  return industry ? pageMetadata(industry.meta, `/industries/${slug}`) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [industry, all] = await Promise.all([getIndustry(slug), listIndustries()]);
  if (!industry) notFound();
  return <IndustryPage industry={industry} all={all} />;
}
