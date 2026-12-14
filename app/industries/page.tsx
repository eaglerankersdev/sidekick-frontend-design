import { ResponsiveCarousel } from "@/components/marketing/ResponsiveCarousel";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Users, FileText, Briefcase, CalendarDays, Receipt, BarChart3, Inbox } from "lucide-react";
import { PageHero, CTASection, FeatureStatusBadge, ctaProps } from "@/components/marketing/ui";
import { IndustrySwitcher } from "@/components/marketing/IndustrySwitcher";
import { getPage, listIndustries, getShared } from "@/lib/cms";
import { content, type Section } from "@/lib/cms-section";
import { industryCardImage, OTHER_SERVICES } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import s from "./industries.module.css";
import { PageSchema } from "@/lib/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("industriesOverview")).meta, "/industries");
}

/** Icons for the seven shared building blocks, in the order editors list them. */
const sharedIcons = [<Inbox key="i" />, <Users key="u" />, <FileText key="f" />, <Briefcase key="b" />, <CalendarDays key="c" />, <Receipt key="r" />, <BarChart3 key="g" />];

export default async function IndustriesPage() {
  const [page, industries, sharedSections] = await Promise.all([getPage("industriesOverview"), listIndustries(), getShared()]);
  const { hero, otherCard, shared, changes, preview, otherServices, multiple, cta } = content(page, "industriesOverview") as unknown as Record<string, Section>;
  const [primary, secondary] = hero.ctas ?? [];
  return (
    <>
      <PageSchema meta={page.meta} path="/industries" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
        actions={
          <>
            {primary && (
              <a href={primary.href} className="btn btn--primary">
                {primary.label} <ArrowRight aria-hidden />
              </a>
            )}
            {secondary && (
              <Link href={secondary.href} className="btn btn--ghost">
                {secondary.label}
              </Link>
            )}
          </>
        }
      ><Image src="/illustrations/service-neighborhood.webp" alt="" width={1200} height={800} sizes="(max-width: 960px) 100vw, 650px" className={s.neighborhood} priority /></PageHero>

      {/* 1. Five featured industries */}
      <section className="section section--white" id="industries" style={{ paddingTop: 40 }}>
        <div className="container">
          <ResponsiveCarousel className={`grid grid--3 ${s.cards}`} label="Industries">
            {industries.map((ind) => (
              <Link key={ind.slug} href={`/industries/${ind.slug}`} className={`card card--hover ${s.card}`}>
                <div className={s.cardPhoto} aria-hidden>
                  <Image src={industryCardImage(ind)} alt="" width={800} height={500} sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 400px" />
                </div>
                <h3>{ind.name}</h3>
                <p>{ind.cardBlurb}</p>
                <span className="text-link">
                  {ind.name} CRM <ArrowRight aria-hidden />
                </span>
              </Link>
            ))}
            {!industries.some((i) => i.slug === OTHER_SERVICES) && (
              <div className={`card ${s.card} ${s.cardOther}`}>
                <div className={s.cardPhoto} aria-hidden>
                  <Image src="/images/industries/other-services.svg" alt="" width={800} height={500} sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 400px" />
                </div>
                <h3>
                  {otherCard.title} <FeatureStatusBadge feature="aiOnboarding" />
                </h3>
                <p>{otherCard.body}</p>
                {otherCard.ctas?.[0] && (
                  <Link href={otherCard.ctas[0].href} className="text-link">
                    {otherCard.ctas[0].label} <ArrowRight aria-hidden />
                  </Link>
                )}
              </div>
            )}
          </ResponsiveCarousel>
        </div>
      </section>

      {/* 2 + 3. Shared vs changes */}
      <section className="section">
        <div className="container">
          <div className={s.twoCol}>
            <div className={`card ${s.col}`} data-reveal>
              <span className="eyebrow">{shared.eyebrow}</span>
              <h2>{shared.title}</h2>
              <p className="lead">{shared.body}</p>
              <ul role="list" className={s.sharedList}>
                {(shared.items ?? []).map((it, i) => (
                  <li key={it.title}>
                    <span className="icon-tile" style={{ marginBottom: 0 }}>
                      {sharedIcons[i]}
                    </span>
                    {it.title}
                  </li>
                ))}
              </ul>
            </div>
            <div className={`card ${s.col} ${s.colNavy}`} data-reveal data-delay="0.1">
              <span className="eyebrow">{changes.eyebrow}</span>
              <h2>{changes.title}</h2>
              <p className="lead">{changes.body}</p>
              <ul role="list" className="check-list">
                {changes.items?.map((it) => (
                  <li key={it.title}>
                    <Check aria-hidden />
                    <span>{it.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Industry preview switcher */}
      <section className="section section--ice">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">{preview.eyebrow}</span>
            <h2>{preview.title}</h2>
            <p>{preview.body}</p>
          </div>
          <IndustrySwitcher industries={industries} shared={sharedSections} />
        </div>
      </section>

      {/* 5 + 6. Other services, multiple services */}
      <section className="section section--white">
        <div className="container grid grid--2">
          <div className="card" data-reveal>
            <span className="eyebrow">
              {otherServices.eyebrow} <FeatureStatusBadge feature="aiOnboarding" />
            </span>
            <h3>{otherServices.title}</h3>
            <p>{otherServices.body}</p>
          </div>
          <div className="card" data-reveal data-delay="0.1">
            <span className="eyebrow">{multiple.eyebrow}</span>
            <h3>{multiple.title}</h3>
            <p>{multiple.body}</p>
            {multiple.ctas?.[0] && (
              <Link href={multiple.ctas[0].href} className="text-link" style={{ marginTop: 14 }}>
                {multiple.ctas[0].label} <ArrowRight aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </section>

      <CTASection {...ctaProps(cta)} />
    </>
  );
}
