import type { Metadata } from "next";
import Image from "next/image";
import { Breadcrumbs, CTASection, ctaProps } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { findPage, getCaseStudy } from "@/lib/cms";
import type { Section } from "@/lib/cms-section";
import type { Media, Testimonial } from "@/lib/cms-types";
import { breadcrumbList, crumbName, faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import { mediaUrl } from "@/lib/media";
import { RichText } from "@/lib/richtext";
import { resolveMissing } from "@/lib/missing";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cs = await getCaseStudy((await params).slug);
  return cs ? seoFor({ ...cs.meta, description: cs.meta?.description ?? cs.summary }, `/case-studies/${cs.slug}`, cs.title) : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const cs = await getCaseStudy(slug);
  const index = await findPage("caseStudies");
  if (!cs || !index) return resolveMissing(`/case-studies/${slug}`);
  const image = typeof cs.featuredImage === "object" ? (cs.featuredImage as Media) : null;
  const src = mediaUrl(image, "hero");
  // Only an approved real customer quote belongs in a case study, never a demonstration quote.
  const quote = typeof cs.testimonial === "object" && (cs.testimonial as Testimonial).kind === "customer" ? (cs.testimonial as Testimonial) : null;
  const faqs = (cs.faqs ?? []).map(({ q, a }) => ({ q, a }));
  const cta = (cs.cta?.title ? cs.cta : (index.caseStudies as unknown as { cta?: Section })?.cta) as Section | undefined;
  const parts = [
    ["The challenge", cs.challenge],
    ["What changed", cs.solution],
    ["The results", cs.results],
  ] as const;
  return (
    <>
      <PageSchema meta={cs.meta} path={`/case-studies/${cs.slug}`} name={cs.title} />
      <JsonLd data={[breadcrumbList([{ name: "Home", path: "/" }, { name: "Case studies", path: "/case-studies" }, { name: crumbName(cs.meta, cs.title), path: `/case-studies/${cs.slug}` }]), ...(faqs.length ? [faqPage(faqs)] : [])]} />
      <article>
        <header className="container pt-6">
          <Breadcrumbs items={[{ label: "Case studies", href: "/case-studies" }, { label: crumbName(cs.meta, cs.customer) }]} />
          <div className="mt-8 max-w-[880px]">
            <p className="font-bold text-cobalt">{cs.customer}</p>
            <h1 className="mt-3 text-h1 leading-[1.06] font-bold text-navy text-balance">{cs.title}</h1>
            <p className="mt-5 max-w-[62ch] text-lead leading-[1.55] text-muted">{cs.summary}</p>
          </div>
          {image && src && <Image src={src} alt={image.alt} width={image.width ?? 1920} height={image.height ?? 1080} priority sizes="(max-width: 1240px) 92vw, 1180px" className="mt-10 aspect-[2/1] w-full rounded-xl bg-canvas object-cover" />}
        </header>
        {!!cs.metrics?.length && (
          <dl className="container mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {cs.metrics.map((m) => (
              <div key={m.label} className="rounded-xl bg-canvas p-6">
                <dt className="text-muted">{m.label}</dt>
                <dd className="mt-1 text-[2rem] font-bold text-navy tabular-nums">{m.value}</dd>
                <dd className="mt-2 text-[0.85rem] text-muted">Source: {m.source}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="container grid gap-12 py-(--section-y)">
          {parts.map(([heading, body]) =>
            body ? (
              <section key={heading} className="max-w-[70ch]">
                <h2 className="text-[clamp(1.5rem,1.2rem+1vw,1.9rem)] font-bold text-navy">{heading}</h2>
                <RichText data={body as never} className="mt-4 text-[1.075rem] leading-[1.75]" />
              </section>
            ) : null,
          )}
          {quote && (
            <figure className="max-w-[70ch] rounded-xl bg-ice p-8">
              <blockquote className="text-[1.25rem] leading-relaxed font-semibold text-navy">“{quote.quote}”</blockquote>
              <figcaption className="mt-4 text-muted">
                {quote.name}
                {quote.role ? `, ${quote.role}` : ""}
                {quote.company ? `, ${quote.company}` : ""}
              </figcaption>
            </figure>
          )}
        </div>
      </article>
      {faqs.length > 0 && <FAQ items={faqs} title={cs.faqTitle ?? undefined} />}
      {cta?.title && <CTASection {...ctaProps(cta)} />}
    </>
  );
}
