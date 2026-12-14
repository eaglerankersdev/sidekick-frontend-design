import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Layers3, Smartphone, Workflow, Sparkles, Building2, Store } from "lucide-react";
import { PageHero, CTASection, HeroActions, ctaProps } from "@/components/marketing/ui";
import { getPage } from "@/lib/cms";
import { content, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import s from "./about.module.css";
import { PageSchema } from "@/lib/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("about")).meta, "/about");
}

const differentIcons = [<Layers3 key="l" />, <Smartphone key="s" />, <Workflow key="w" />, <Sparkles key="a" />];
const pathIcons = [<Building2 key="b" />, <Store key="s" />];

export default async function AboutPage() {
  const page = await getPage("about");
  const c = content(page, "about");
  const { hero, purpose, why, different, personality, paths, cta } = c as unknown as Record<string, Section>;
  return (
    <>
      <PageSchema meta={page.meta} path="/about" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
        actions={<HeroActions ctas={hero.ctas} />}
      >
        <div className={s.mascot} aria-hidden>
          <Image src="/brand/sidekick-crm-logo.png" alt="" width={2048} height={778} priority />
        </div>
      </PageHero>

      {/* 1 + 2 */}
      <section className="section section--white">
        <div className="container grid grid--2">
          <div className="card" data-reveal>
            <span className="eyebrow">{purpose.eyebrow}</span>
            <h3>{purpose.title}</h3>
            <p>{purpose.body}</p>
          </div>
          <div className="card" data-reveal data-delay="0.1">
            <span className="eyebrow">{why.eyebrow}</span>
            <h3>{why.title}</h3>
            <p>{why.body}</p>
          </div>
        </div>
      </section>

      {/* 3. What makes SideKick different */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{different.eyebrow}</span>
            <h2>{different.title}</h2>
          </div>
          <div className="grid grid--4" data-reveal-stagger>
            {(different.items ?? []).map((d, i) => ({ icon: differentIcons[i], t: d.title, b: d.body })).map((c) => (
              <div key={c.t} className="card card--hover">
                <span className="icon-tile">{c.icon}</span>
                <h3>{c.t}</h3>
                <p>{c.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Personality */}
      <section className="section section--navy">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">{personality.eyebrow}</span>
            <h2>{personality.title}</h2>
            <p className="lead">{personality.body}</p>
            <ul role="list" className="check-list">
              {personality.items?.map((it) => (
                <li key={it.title}>
                  <Check aria-hidden />
                  <span>{it.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.quoteCard} data-reveal="scale">
            <p>&quot;{personality.note}&quot;</p>
          </div>
        </div>
      </section>

      {/* 5. Two buyer paths */}
      <section className="section section--white">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">{paths.eyebrow}</span>
            <h2>{paths.title}</h2>
          </div>
          <div className="grid grid--2" data-reveal-stagger>
            {paths.items?.map((p, i) => (
              <Link key={p.title} href={p.href ?? "/contact"} className={`card card--hover ${s.path}`}>
                <span className="icon-tile">{pathIcons[i]}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <span className="text-link">
                  {p.detail} <ArrowRight aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CTASection {...ctaProps(cta)} />
    </>
  );
}
