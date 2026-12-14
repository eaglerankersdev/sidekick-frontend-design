import { CrmScreen } from "@/components/marketing/CrmScreen";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero, CTASection, HeroActions, ctaProps } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { Browser } from "@/components/mocks/Mocks";
import { getPage } from "@/lib/cms";
import { content, faqItems, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import { faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import s from "./features.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("featuresOverview")).meta, "/features");
}

export default async function FeaturesPage() {
  const page = await getPage("featuresOverview");
  const c = content(page, "featuresOverview");
  const { hero, modules, modulesAcross, intake, workspaces, billing, billingInvoice, team, more, cta } = c as unknown as Record<string, Section>;
  return (
    <>
      <PageSchema meta={page.meta} path="/features" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
        actions={<HeroActions ctas={hero.ctas} />}
      >
        <Browser>
          <CrmScreen screen="dashboard" preload />
        </Browser>
      </PageHero>

      {/* 1. Core modules */}
      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{modules.eyebrow}</span>
            <h2>{modules.title}</h2>
            <p>{modules.body}</p>
          </div>
          <ol role="list" className={s.flow} data-reveal-stagger>
            {(modules.items ?? []).map((m) => (
              <li key={m.title}>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </li>
            ))}
          </ol>
          <div className={s.across} data-reveal>
            {(modulesAcross.items ?? []).map((m) => (
              <div key={m.title}>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Lead intake */}
      <section className="section">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">{intake.eyebrow}</span>
            <h2>{intake.title}</h2>
            <p className="lead">{intake.body}</p>
            <ul role="list" className="check-list">
              {intake.items?.map((it) => (
                <li key={it.title}>
                  <Check aria-hidden />
                  <span>
                    {it.title} {it.detail && <span className="muted">{it.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal="scale">
            <CrmScreen screen="leads" />
          </div>
        </div>
      </section>

      {/* 3. Service workspaces */}
      <section className="section section--ice">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">{workspaces.eyebrow}</span>
            <h2>{workspaces.title}</h2>
            <p>{workspaces.body}</p>
          </div>
          <div className={s.workspaces} data-reveal-stagger>
            {(
              [
                ["Basic", 1],
                ["Middle plan", 2],
                ["Highest plan", 3],
              ] as const
            ).map(([name, n]) => (
              <div key={name} className={s.wsCard}>
                <p className={s.wsPlan}>{name}</p>
                <h3>
                  {n} workspace{n > 1 ? "s" : ""}
                </h3>
                <div className={s.wsSlots} role="img" aria-label={`${n} of 3 workspaces`}>
                  {[1, 2, 3].map((i) => (
                    <span key={i} data-on={i <= n || undefined} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className={s.shared} data-reveal>
            {workspaces.note}
          </p>
        </div>
      </section>

      {/* 4. Quoting and invoicing */}
      <section className={`section ${s.billing}`}>
        <div className="container">
          <div className={s.billingHead}>
            <div data-reveal>
              <span className="eyebrow">{billing.eyebrow}</span>
              <h2>{billing.title}</h2>
            </div>
            <div data-reveal>
              <p className="lead">{billing.body}</p>
            </div>
          </div>

          <div className={s.billingGrid}>
            <figure className={s.quoteCard} data-reveal="scale">
              <CrmScreen screen="quote" className={s.shot} sizes="(max-width: 960px) 92vw, 760px" />
              <figcaption className={s.notch}>Quote editor</figcaption>
            </figure>

            <article className={s.invoiceCol} data-reveal>
              <div className={s.invoiceCard}>
                <CrmScreen screen="invoice" className={s.shot} sizes="(max-width: 960px) 92vw, 460px" />
              </div>
              <h3>{billingInvoice.title}</h3>
              <p>{billingInvoice.body}</p>
              {billingInvoice.ctas?.[0] && (
                <Link href={billingInvoice.ctas[0].href} className={s.detailLink}>
                  {billingInvoice.ctas[0].label} <ArrowRight aria-hidden />
                </Link>
              )}
            </article>
          </div>
        </div>
      </section>

      {/* 5. Team control */}
      <section className="section section--navy">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">{team.eyebrow}</span>
            <h2>{team.title}</h2>
            <p className="lead">{team.body}</p>
            <ul role="list" className="check-list">
              {team.items?.map((it) => (
                <li key={it.title}>
                  <Check aria-hidden />
                  <span>{it.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.roles} data-reveal="scale">
            <CrmScreen screen="permissions" />
          </div>
        </div>
      </section>

      {/* 6. More capabilities */}
      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{more.eyebrow}</span>
            <h2>{more.title}</h2>
          </div>
          <ul role="list" className={s.more} data-reveal-stagger>
            {(more.items ?? []).map((m) => (
              <li key={m.title}>
                <Link href={m.href ?? "/features"} className={s.moreRow}>
                  <h3>{m.title}</h3>
                  <p>{m.body}</p>
                  <ArrowRight aria-hidden className={s.moreArrow} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. FAQ */}
      {!!c.faqs?.length && <JsonLd data={faqPage(faqItems(c.faqs))} />}
      <FAQ items={faqItems(c.faqs)} title={c.faqTitle ?? undefined} />

      {/* 8. CTA */}
      <CTASection {...ctaProps(cta)} />
    </>
  );
}
