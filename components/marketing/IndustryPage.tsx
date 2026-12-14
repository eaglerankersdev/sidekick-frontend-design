import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import type { Industry, Media } from "@/lib/cms-types";
import { getShared } from "@/lib/cms";
import { mediaUrl } from "@/lib/media";
import { PageHero, SectionList, CTASection } from "./ui";
import { FAQ } from "./SiteFAQ";
import { NavIcon } from "./NavIcon";
import { PointIcon } from "./PointIcon";
import { Browser, PreviewLabel } from "@/components/mocks/Mocks";
import { CrmScreen, type CrmScreenName } from "./CrmScreen";
import { breadcrumbList, crumbName, faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import s from "./IndustryPage.module.css";

const media = (v: unknown) => (v && typeof v === "object" ? (v as Media) : null);
/** A CMS value, or the old coded default when the field has never been set. An editor's empty value hides it. */
const or = <T,>(value: T | null | undefined, fallback: T) => (value === undefined ? fallback : value);

/** A product screen in a browser frame, an uploaded image, or (legacy) the coded industry artwork. */
function Visual({ screen, image, slug, preload, sizes }: { screen?: string | null; image: Media | null; slug: string; preload?: boolean; sizes: string }) {
  if (image) {
    const src = mediaUrl(image, "feature");
    if (src)
      return (
        <Image src={src} alt={image.alt ?? ""} width={image.width ?? 1200} height={image.height ?? 800} preload={preload} sizes={sizes} className="block h-auto w-full rounded-[20px] bg-white" />
      );
  }
  if (screen)
    return (
      <Browser url={`crm.sidekickgrp.com/${slug}`}>
        <CrmScreen screen={screen as CrmScreenName} preload={preload} />
      </Browser>
    );
  return <Image src={`/images/industries/${slug}.svg`} alt="" width={800} height={500} preload={preload} sizes={sizes} className="block h-auto w-full rounded-[28px]" />;
}

/** Right under the hero: who the page is for and the problems it solves, in the trade's own words. */
async function About({ ind }: { ind: Industry }) {
  const a = ind.about;
  const prefix = (await getShared().catch(() => null))?.labels?.withSideKick ?? "With SideKick:";
  if (!a || a.show === false || !a.title) return null;
  const points = a.points ?? [];
  return (
    <section className="section" aria-labelledby="industry-about">
      <div className="container grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+40px)] lg:self-start">
          {a.eyebrow && <span className="eyebrow">{a.eyebrow}</span>}
          <h2 id="industry-about" className="mt-3 text-[clamp(1.7rem,1.25rem+1.7vw,2.6rem)] leading-[1.1] font-bold text-navy text-balance">
            {a.title}
          </h2>
          {a.body && <p className="mt-5 max-w-[56ch] text-lead leading-[1.6] text-muted">{a.body}</p>}
          {a.closing && (
            <p className="mt-6 flex max-w-[52ch] gap-3 rounded-xl bg-white px-4 py-3 text-[0.98rem] font-semibold text-navy ring-1 ring-line ring-inset">
              <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-cobalt" />
              {a.closing}
            </p>
          )}
        </div>
        {points.length > 0 && (
          <ol role="list" className="grid" data-reveal-stagger>
            {points.map((p, i) => (
              <li key={p.id ?? i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 border-t border-line py-7 first:border-t-0 first:pt-0 lg:first:pt-2">
                <span className="grid size-12 place-items-center rounded-full bg-white text-cobalt ring-1 ring-line ring-inset">
                  <PointIcon name={p.icon} className="size-[22px]" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="text-[0.82rem] font-bold tracking-wide text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-1 text-[1.25rem] leading-snug font-bold text-navy text-balance">{p.title}</h3>
                  <p className="mt-2 max-w-[60ch] leading-relaxed text-muted">
                    {prefix && <span className="font-bold text-cobalt">{prefix} </span>}
                    {p.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

export function IndustryPage({ industry: ind, all }: { industry: Industry; all: Industry[] }) {
  const picked = (ind.moreIndustries ?? []).filter((o): o is Industry => !!o && typeof o === "object");
  const others = picked.length ? picked : all.filter((i) => i.slug !== ind.slug);
  const sections = (ind.sections ?? []).map((sec) => ({ title: sec.title, body: sec.body, note: sec.note ?? undefined, bullets: sec.bullets?.length ? sec.bullets.map((b) => b.text) : undefined }));
  // The coded "Real screen" label never sits above an uploaded photo.
  const heroCaption = media(ind.heroImage) && (ind.heroCaption ?? "").startsWith("Real screen") ? null : or(ind.heroCaption, ind.heroScreen ? `Real screen · ${ind.name} demo workspace` : null);
  const secondary = or(ind.secondaryLabel, "Explore Features");
  const asideOn = ind.asideShow ?? ind.asideVisual !== "none";
  const showAside = asideOn && (!!media(ind.asideImage) || !!ind.asideScreen);
  const asideCaption = or(ind.asideCaption, "Workspace preview");
  const closingLabel = ind.closingLabel || ind.cta;

  return (
    <>
      <PageSchema meta={ind.meta} path={`/industries/${ind.slug}`} name={`${ind.name} CRM`} />
      <JsonLd data={[breadcrumbList([{ name: "Home", path: "/" }, { name: "Industries", path: "/industries" }, { name: crumbName(ind.meta, ind.name), path: `/industries/${ind.slug}` }]), ...(ind.faqs?.length ? [faqPage(ind.faqs)] : [])]} />
      <PageHero
        breadcrumbs={[{ label: "Industries", href: "/industries" }, { label: crumbName(ind.meta, ind.name) }]}
        eyebrow={or(ind.heroEyebrow, `${ind.name} CRM`) ?? undefined}
        title={ind.heroTitle}
        accent={ind.heroAccent ?? undefined}
        intro={ind.intro}
        actions={
          <>
            <Link href={ind.ctaHref || "/contact"} className="btn btn--primary">
              {ind.cta} <ArrowRight aria-hidden />
            </Link>
            {secondary && (
              <Link href={ind.secondaryHref || "/features"} className="btn btn--ghost">
                {secondary}
              </Link>
            )}
          </>
        }
      >
        <div className={s.heroVisual}>
          {heroCaption && <PreviewLabel>{heroCaption}</PreviewLabel>}
          <Visual screen={ind.heroScreen} image={media(ind.heroImage)} slug={ind.slug} preload sizes="(max-width: 960px) 92vw, 620px" />
        </div>
      </PageHero>

      <About ind={ind} />

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{or(ind.howEyebrow, "How it works")}</span>
            <h2>{or(ind.howTitle, `The ${ind.name.toLowerCase()} workflow, step by step.`)}</h2>
          </div>
          <div className={showAside ? s.layout : undefined}>
            <SectionList items={sections} />
            {showAside && (
              <aside className={s.aside}>
                <div className={s.asideCard}>
                  {asideCaption && <PreviewLabel>{asideCaption}</PreviewLabel>}
                  <Visual screen={ind.asideScreen} image={media(ind.asideImage)} slug={ind.slug} sizes="400px" />
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      {ind.moreShow !== false && others.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">{or(ind.moreEyebrow, "More industries")}</span>
              <h2>{or(ind.moreTitle, "Same foundation, other setups.")}</h2>
            </div>
            <div className="grid grid--4" data-reveal-stagger>
              {others.map((o) => (
                <Link key={o.slug} href={`/industries/${o.slug}`} className="card card--hover">
                  <span className="icon-tile">
                    <NavIcon name={o.icon} />
                  </span>
                  <h3>{o.name}</h3>
                  <p>{o.cardBlurb}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {!!ind.faqs?.length && <FAQ items={ind.faqs.map(({ q, a }) => ({ q, a }))} title={ind.faqTitle ?? undefined} />}

      <CTASection
        title={or(ind.closingTitle, `See ${ind.name.toLowerCase()} in SideKick.`) ?? ""}
        body={or(ind.closingBody, "A walkthrough of your workflow, with your services in mind.") ?? ""}
        primary={{ label: closingLabel, href: ind.closingHref || "/contact" }}
      />
    </>
  );
}
