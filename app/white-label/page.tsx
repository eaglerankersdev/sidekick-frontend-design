import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Palette, Users, Database, Handshake, Server, Lock } from "lucide-react";
import { PageHero, CTASection, FeatureStatusBadge, HeroActions, ctaProps } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { BrandPreview } from "@/components/marketing/BrandPreview";
import { getPage } from "@/lib/cms";
import { content, faqItems, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import { faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import s from "./white-label.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("whiteLabel")).meta, "/white-label");
}

const pillarIcons = [<Users key="u" />, <Database key="d" />, <Handshake key="h" />, <Server key="s" />];

export default async function WhiteLabelPage() {
  const page = await getPage("whiteLabel");
  const c = content(page, "whiteLabel");
  const { hero, meaning, pillars, preview, cta } = c as unknown as Record<string, Section>;
  return (
    <>
      <PageSchema meta={page.meta} path="/white-label" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
        actions={<HeroActions ctas={hero.ctas} />}
      >
        <BrandPreview />
      </PageHero>

      {/* 1. What white-label means */}
      <section className="section section--white">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">{meaning.eyebrow}</span>
            <h2>{meaning.title}</h2>
            <p className="lead">{meaning.body}</p>
            <ul role="list" className="check-list">
              {(meaning.items ?? []).map((it) => it.title).map((x) => (
                <li key={x}>
                  <Check aria-hidden />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.identity} data-reveal="scale" aria-hidden>
            <div className={s.idRow}>
              <span className={s.idLogo} style={{ background: "#002052" }} />
              <span>
                <strong>Your Brand CRM</strong>
                <em>crm.yourbrand.com</em>
              </span>
            </div>
            <div className={s.idRow}>
              <span className={s.idLogo} style={{ background: "#0a7a4f" }} />
              <span>
                <strong>Another Partner CRM</strong>
                <em>app.anotherpartner.com</em>
              </span>
            </div>
            <div className={s.idFoot}>
              <Lock aria-hidden /> Same platform underneath. Different identity on top.
            </div>
          </div>
        </div>
      </section>

      {/* 3-6 */}
      <section className="section">
        <div className="container">
          <div className="grid grid--2" data-reveal-stagger>
            {(pillars.items ?? []).map((p, i) => ({ icon: pillarIcons[i], title: p.title, body: p.body })).map((c) => (
              <div key={c.title} className="card card--hover">
                <span className="icon-tile">{c.icon}</span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Branding preview */}
      <section className="section section--navy">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">
              {preview.eyebrow} <FeatureStatusBadge status="concept" />
            </span>
            <h2>{preview.title}</h2>
            <p>{preview.body}</p>
          </div>
          <BrandPreview dark />
        </div>
      </section>

      {!!c.faqs?.length && <JsonLd data={faqPage(faqItems(c.faqs))} />}

      <FAQ items={faqItems(c.faqs)} title={c.faqTitle ?? undefined} />
      <CTASection {...ctaProps(cta)} />
      <span hidden>
        <Palette />
      </span>
    </>
  );
}
