import type { Metadata } from "next";
import { IndustryPage } from "@/components/marketing/IndustryPage";
import { getIndustry, listIndustries } from "@/lib/cms";
import { resolveMissing } from "@/lib/missing";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await listIndustries()).map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  return industry ? seoFor(industry.meta, `/industries/${slug}`, `${industry.name} CRM`) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [industry, all] = await Promise.all([getIndustry(slug), listIndustries()]);
  if (!industry) return resolveMissing(`/industries/${slug}`);
  return <IndustryPage industry={industry} all={all} />;
}
