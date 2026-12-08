import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeatureDetailPage } from "@/components/marketing/FeatureDetailPage";
import { getFeature, getShared, listFeatures } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await listFeatures()).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const feature = await getFeature(slug);
  return feature ? pageMetadata(feature.meta, `/features/${slug}`) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [feature, all, shared] = await Promise.all([getFeature(slug), listFeatures(), getShared()]);
  if (!feature) notFound();
  return <FeatureDetailPage feature={feature} all={all} shared={shared} />;
}
