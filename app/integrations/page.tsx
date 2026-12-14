import type { Metadata } from "next";
import Link from "next/link";
import { MCPConnections } from "@/components/marketing/MCPConnections";
import { ArrowRight, Inbox, Check, Info } from "lucide-react";
import { PageHero, CTASection, HeroActions, ctaProps } from "@/components/marketing/ui";
import { getPage, getShared, listIntegrations } from "@/lib/cms";
import { content, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import s from "./integrations.module.css";
import { BrandLogo, BrandBadge, type Brand } from "@/components/marketing/BrandLogo";
import { PageSchema } from "@/lib/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("integrationsOverview")).meta, "/integrations");
}

/** Brand logo or the inbox tile, as the cards were coded. */
function CardIcon({ logo }: { logo?: string | null }) {
  return !logo || logo === "inbox" ? (
    <span className="icon-tile">
      <Inbox />
    </span>
  ) : (
    <BrandLogo brand={logo as Brand} />
  );
}

export default async function IntegrationsPage() {
  const [page, cards, shared] = await Promise.all([getPage("integrationsOverview"), listIntegrations(), getShared()]);
  const { hero, cards: cardsCopy, cta } = content(page, "integrationsOverview") as unknown as Record<string, Section>;
  return (
    <>
      <PageSchema meta={page.meta} path="/integrations" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
        align="center"
        actions={<HeroActions ctas={hero.ctas} />}
      />

      <section className="section section--white" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className={s.cards} data-reveal-stagger>
            {cards.map((c) => (
              <article key={c.id} className={`card card--hover ${s.card} ${c.sourceBrands?.length ? s.leadCard : ""}`}>
                <div className={s.cardHead}>
                  <CardIcon logo={c.logo} />
                </div>
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
                {!!c.sourceBrands?.length && <div className={s.sources}><span>Lead source examples</span><div>{c.sourceBrands.map(brand => <BrandBadge key={brand} brand={brand as Brand} />)}</div>{c.sourcesNote && <small>{c.sourcesNote}</small>}</div>}
                <ul role="list" className="check-list" style={{ marginTop: 16, gap: 8 }}>
                  {(c.points ?? []).map((p) => (
                    <li key={p.text}>
                      <Check aria-hidden />
                      <span style={{ fontSize: "0.95rem" }}>{p.text}</span>
                    </li>
                  ))}
                </ul>
                {c.guideHref && (
                  <Link href={c.guideHref} className="text-link" style={{ marginTop: 14 }}>
                    {c.guideLabel ?? "Connection guide"} <ArrowRight aria-hidden />
                  </Link>
                )}
              </article>
            ))}
          </div>
          <p className={s.fine} data-reveal>
            <Info aria-hidden /> {cardsCopy.note}
          </p>
        </div>
      </section>

      <MCPConnections copy={shared.mcp} />

      <CTASection {...ctaProps(cta)} />
    </>
  );
}
