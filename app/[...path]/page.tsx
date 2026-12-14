import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CrmScreen, type CrmScreenName } from "@/components/marketing/CrmScreen";
import { Testimonials } from "@/components/marketing/Testimonials";
import { CTASection, HeroActions, PageHero, SectionList, ctaProps } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { Browser } from "@/components/mocks/Mocks";
import { getLandingPage, getShared, landingPaths } from "@/lib/cms";
import type { Section } from "@/lib/cms-section";
import type { Feature, Industry, LandingPage, Media, Testimonial } from "@/lib/cms-types";
import { breadcrumbList, crumbName, faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import { mediaUrl } from "@/lib/media";
import { resolveMissing } from "@/lib/missing";
import { RichText } from "@/lib/richtext";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ path: string[] }> };

/** Landing pages created in the CMS at any free address (validated there against coded routes). */
const toPath = (parts: string[]) => `/${parts.map(decodeURIComponent).join("/")}`;

async function find(path: string) {
  if (!/^\/[a-z0-9-]+(\/[a-z0-9-]+){0,2}$/.test(path) || !(await landingPaths()).has(path)) return null;
  return getLandingPage(path);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = toPath((await params).path);
  const page = await find(path);
  return page ? seoFor(page.meta, path, page.title) : {};
}

function relatedHref(rel: NonNullable<LandingPage["related"]>[number]) {
  const doc = rel.value;
  if (typeof doc !== "object") return null;
  if (rel.relationTo === "industries") return { href: `/industries/${(doc as Industry).slug}`, label: (doc as Industry).name };
  if (rel.relationTo === "features") return { href: `/features/${(doc as Feature).slug}`, label: (doc as Feature).eyebrow };
  return { href: (doc as LandingPage).path, label: (doc as LandingPage).title };
}

export default async function LandingPageRoute({ params }: Props) {
  const path = toPath((await params).path);
  const [page, shared] = await Promise.all([find(path), getShared()]);
  if (!page) return resolveMissing(path);
  const hero = page.hero as Section;
  const benefits = page.benefits as Section;
  const image = typeof page.heroImage === "object" ? (page.heroImage as Media) : null;
  const imageSrc = mediaUrl(image, "feature");
  const steps = (page.steps ?? []).map((s) => ({ title: s.title, body: s.body, note: s.note ?? undefined, bullets: s.bullets?.length ? s.bullets.map((b) => b.text) : undefined }));
  const quotes = (page.testimonials ?? []).filter((t): t is Testimonial => typeof t === "object" && t !== null);
  const related = (page.related ?? []).map(relatedHref).filter((r): r is { href: string; label: string } => !!r);
  const faqs = (page.faqs ?? []).map(({ q, a }) => ({ q, a }));
  return (
    <>
      <PageSchema meta={page.meta} path={path} name={page.title} />
      <JsonLd data={[breadcrumbList([{ name: "Home", path: "/" }, { name: crumbName(page.meta, page.title), path }]), ...(faqs.length ? [faqPage(faqs)] : [])]} />
      <PageHero eyebrow={hero.eyebrow ?? undefined} title={hero.title ?? ""} accent={hero.accent ?? undefined} intro={hero.body ?? ""} actions={<HeroActions ctas={hero.ctas} />}>
        {image && imageSrc ? (
          <Image src={imageSrc} alt={image.alt} width={image.width ?? 1280} height={image.height ?? 800} priority sizes="(max-width: 960px) 92vw, 620px" className="block h-auto w-full rounded-[28px]" />
        ) : page.heroScreen ? (
          <Browser>
            <CrmScreen screen={page.heroScreen as CrmScreenName} preload />
          </Browser>
        ) : undefined}
      </PageHero>

      {!!benefits?.items?.length && (
        <section className="section section--white">
          <div className="container">
            <div className="section-head">
              {benefits.eyebrow && <span className="eyebrow">{benefits.eyebrow}</span>}
              {benefits.title && <h2>{benefits.title}</h2>}
              {benefits.body && <p>{benefits.body}</p>}
            </div>
            <ul role="list" className="grid gap-x-14 sm:grid-cols-2" data-reveal-stagger>
              {benefits.items.map((b) => (
                <li key={b.title} className="border-t border-line py-7">
                  <h3 className="text-[1.25rem] font-bold text-navy">{b.title}</h3>
                  {b.body && <p className="mt-2 text-muted">{b.body}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {!!page.content?.root?.children?.length && (
        <section className="section" aria-label={page.title}>
          <div className="container">
            <RichText data={page.content as never} className="mx-auto max-w-[70ch] text-[1.075rem] leading-[1.75]" />
          </div>
        </section>
      )}

      {steps.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>{page.stepsTitle}</h2>
            </div>
            <SectionList items={steps} />
          </div>
        </section>
      )}

      {quotes.length > 0 && (
        <Testimonials
          items={quotes.map((t) => ({ id: String(t.id), name: t.name, role: t.role ?? "", company: t.company ?? "", quote: t.quote }))}
          heading={shared.testimonials}
          preview={quotes.some((t) => t.kind === "demo")}
        />
      )}

      {related.length > 0 && (
        <section className="section section--white" aria-labelledby="related-pages">
          <div className="container">
            <h2 id="related-pages" className="text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-bold text-navy">Related</h2>
            <ul role="list" className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {related.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="inline-flex min-h-11 items-center gap-1.5 font-bold text-cobalt hover:underline">
                    {r.label} <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {faqs.length > 0 && <FAQ items={faqs} title={page.faqTitle ?? undefined} />}
      {(page.cta as Section)?.title && <CTASection {...ctaProps(page.cta as Section)} />}
    </>
  );
}
