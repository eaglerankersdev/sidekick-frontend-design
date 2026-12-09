import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Industry } from "@/lib/cms-types";
import { mediaUrl } from "@/lib/media";
import { PageHero, SectionList, CTASection, FAQ } from "./ui";
import { NavIcon } from "./NavIcon";
import { Browser, PreviewLabel } from "@/components/mocks/Mocks";
import Image from "next/image";
import { CrmScreen, type CrmScreenName } from "./CrmScreen";
import { breadcrumbList, faqPage, JsonLd } from "@/lib/jsonld";
import s from "./IndustryPage.module.css";

function HeroVisual({ ind }: { ind: Industry }) {
  const screen = ind.heroScreen as CrmScreenName | null | undefined;
  if (!screen) {
    const image = ind.heroImage && typeof ind.heroImage === "object" ? ind.heroImage : null;
    return (
      <Image
        src={mediaUrl(image, "feature") ?? `/images/industries/${ind.slug}.svg`}
        alt={image?.alt ?? ""}
        width={image?.width ?? 800}
        height={image?.height ?? 500}
        preload
        sizes="(max-width: 960px) 92vw, 620px"
        className="block h-auto w-full rounded-[28px]"
      />
    );
  }
  return (
    <Browser url={`crm.sidekickgrp.com/${ind.slug}`}>
      <CrmScreen screen={screen} preload />
    </Browser>
  );
}

export function IndustryPage({ industry: ind, all }: { industry: Industry; all: Industry[] }) {
  const others = all.filter((i) => i.slug !== ind.slug);
  const aside = ind.asideScreen as CrmScreenName | null | undefined;
  const sections = (ind.sections ?? []).map((sec) => ({ title: sec.title, body: sec.body, note: sec.note ?? undefined, bullets: sec.bullets?.length ? sec.bullets.map((b) => b.text) : undefined }));
  return (
    <>
      <JsonLd data={[breadcrumbList([{ name: "Home", path: "/" }, { name: "Industries", path: "/industries" }, { name: ind.name, path: `/industries/${ind.slug}` }]), ...(ind.faqs?.length ? [faqPage(ind.faqs)] : [])]} />
      <PageHero
        breadcrumbs={[{ label: "Industries", href: "/industries" }, { label: ind.name }]}
        eyebrow={`${ind.name} CRM`}
        title={ind.heroTitle}
        accent={ind.heroAccent ?? undefined}
        intro={ind.intro}
        actions={
          <>
            <Link href="/contact" className="btn btn--primary">
              {ind.cta} <ArrowRight aria-hidden />
            </Link>
            <Link href="/features" className="btn btn--ghost">
              Explore Features
            </Link>
          </>
        }
      >
        <div className={s.heroVisual}>
          {ind.heroScreen && <PreviewLabel>{`Real screen · ${ind.name} demo workspace`}</PreviewLabel>}
          <HeroVisual ind={ind} />
        </div>
      </PageHero>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2>The {ind.name.toLowerCase()} workflow, step by step.</h2>
          </div>
          <div className={s.layout}>
            <SectionList items={sections} />
            <aside className={s.aside}>
              <div className={s.asideCard}>
                {aside && (
                  <>
                    <PreviewLabel>Workspace preview</PreviewLabel>
                    <Browser url={`crm.sidekickgrp.com/${ind.slug}`}>
                      <CrmScreen screen={aside} />
                    </Browser>
                  </>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">More industries</span>
            <h2>Same foundation, other setups.</h2>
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

      {!!ind.faqs?.length && <FAQ items={ind.faqs.map(({ q, a }) => ({ q, a }))} title={ind.faqTitle ?? undefined} />}

      <CTASection title={`See ${ind.name.toLowerCase()} in SideKick.`} body="A walkthrough of your workflow, with your services in mind." primary={{ label: ind.cta, href: "/contact" }} />
    </>
  );
}
