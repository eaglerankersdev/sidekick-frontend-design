import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CTASection, HeroActions, PageHero, ctaProps } from "@/components/marketing/ui";
import { findPage, listCaseStudies } from "@/lib/cms";
import type { Section } from "@/lib/cms-section";
import type { Media } from "@/lib/cms-types";
import { mediaUrl } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { PageSchema } from "@/lib/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  const page = await findPage("caseStudies");
  return page ? pageMetadata(page.meta, "/case-studies") : {};
}

export default async function CaseStudiesPage() {
  const [index, studies] = await Promise.all([findPage("caseStudies"), listCaseStudies()]);
  if (!index || studies.length === 0) notFound();
  const { hero, cta } = index.caseStudies as unknown as Record<string, Section>;
  return (
    <>
      <PageSchema meta={index.meta} path="/case-studies" name={index.title} />
      <PageHero eyebrow={hero.eyebrow ?? undefined} title={hero.title ?? ""} accent={hero.accent ?? undefined} intro={hero.body ?? ""} actions={<HeroActions ctas={hero.ctas} />} />
      <section className="section section--white" style={{ paddingTop: 40 }}>
        <ul role="list" className="container grid gap-10 md:grid-cols-2">
          {studies.map((cs) => {
            const image = typeof cs.featuredImage === "object" ? (cs.featuredImage as Media) : null;
            const src = mediaUrl(image, "card");
            return (
              <li key={cs.id} className="group">
                <Link href={`/case-studies/${cs.slug}`} className="block">
                  {image && src ? (
                    <Image src={src} alt={image.alt} width={image.width ?? 1280} height={image.height ?? 800} sizes="(max-width: 768px) 92vw, 560px" className="aspect-[16/10] w-full rounded-xl bg-canvas object-cover" />
                  ) : (
                    <div aria-hidden className="aspect-[16/10] w-full rounded-xl bg-ice" />
                  )}
                  <p className="mt-5 font-bold text-cobalt">{cs.customer}</p>
                  <h2 className="mt-2 text-[1.45rem] leading-snug font-bold text-navy group-hover:text-cobalt">{cs.title}</h2>
                  <p className="mt-2 text-muted">{cs.summary}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      {cta?.title && <CTASection {...ctaProps(cta)} />}
    </>
  );
}
