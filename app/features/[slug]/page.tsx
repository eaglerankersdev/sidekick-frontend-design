import type { Metadata } from "next";
import { FeatureDetailPage } from "@/components/marketing/FeatureDetailPage";
import { getFeature, getShared, listFeatures } from "@/lib/cms";
import { resolveMissing } from "@/lib/missing";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await listFeatures()).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const feature = await getFeature(slug);
  return feature ? seoFor(feature.meta, `/features/${slug}`, feature.eyebrow) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [feature, all, shared] = await Promise.all([getFeature(slug), listFeatures(), getShared()]);
  if (!feature) return resolveMissing(`/features/${slug}`);
  return <FeatureDetailPage feature={feature} all={all} shared={shared} />;
}
