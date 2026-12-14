import { CrmScreen } from "@/components/marketing/CrmScreen";
import Link from "next/link";
import { MCPConnections } from "./MCPConnections";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { Feature, Media, SharedSection } from "@/lib/cms-types";
import { mediaUrl } from "@/lib/media";
import { PageHero, SectionList, CTASection, Guardrail } from "./ui";
import { FAQ } from "./SiteFAQ";
import type { CrmScreenName } from "./CrmScreen";
import { TimelineMock, Phone, JobPhoneMock, Browser, PreviewLabel } from "@/components/mocks/Mocks";
import { breadcrumbList, crumbName, faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import s from "./FeatureDetailPage.module.css";

function Visual({ f }: { f: Feature }) {
  const image = f.heroImage && typeof f.heroImage === "object" ? (f.heroImage as Media) : null;
  const src = image && f.visual !== "mobile" ? mediaUrl(image, "feature") : null;
  if (image && src) return <Image src={src} alt={image.alt ?? ""} width={image.width ?? 1200} height={image.height ?? 800} preload sizes="(max-width: 960px) 92vw, 620px" className="block h-auto w-full rounded-[20px] bg-white" />;
  switch (f.visual) {
    case "screen":
      return f.heroScreen ? <CrmScreen screen={f.heroScreen as CrmScreenName} /> : null;
    case "mobile":
      return (
        <div className={s.mobile}>
          <div className={s.mobileBrowser}>
            <Browser url="crm.sidekickgrp.com/jobs">
              <div className={s.mobileSummary}><span>Job SK-1042 · Crew A</span><strong>Driveway + walkway clean</strong><p>The same job, from office to field.</p><TimelineMock stages={["Scheduled", "On site", "In progress", "Complete"]} done={2} /></div>
            </Browser>
          </div>
          <div className={s.mobilePhone}>
            <Phone>
              <JobPhoneMock />
            </Phone>
          </div>
        </div>
      );
    default:
      return null;
  }
}

export function FeatureDetailPage({ feature: f, all, shared }: { feature: Feature; all: Feature[]; shared: SharedSection }) {
  const sections = (f.sections ?? []).map((sec) => ({ title: sec.title, body: sec.body, note: sec.note ?? undefined, bullets: sec.bullets?.length ? sec.bullets.map((b) => b.text) : undefined }));
  return (
    <>
      <PageSchema meta={f.meta} path={`/features/${f.slug}`} name={f.eyebrow} />
      <JsonLd data={[breadcrumbList([{ name: "Home", path: "/" }, { name: "Features", path: "/features" }, { name: crumbName(f.meta, f.eyebrow), path: `/features/${f.slug}` }]), ...(f.faqs?.length ? [faqPage(f.faqs)] : [])]} />
      <PageHero
        breadcrumbs={[{ label: "Features", href: "/features" }, { label: crumbName(f.meta, f.eyebrow) }]}
        eyebrow={f.eyebrow}
        title={f.heroTitle}
        accent={f.heroAccent ?? undefined}
        intro={f.intro}
        actions={
          <>
            <Link href={f.ctaHref || "/contact"} className="btn btn--primary">
              {f.cta} <ArrowRight aria-hidden />
            </Link>
            {f.secondaryLabel && f.secondaryHref ? (
              <Link href={f.secondaryHref} className="btn btn--ghost">
                {f.secondaryLabel}
              </Link>
            ) : (
              <span style={{ display: "inline-flex", alignItems: "center" }} />
            )}
          </>
        }
      >
        <div className={s.visual}>
          {(f.previewLabel ?? "Product preview · sample data") && <PreviewLabel>{f.previewLabel ?? "Product preview · sample data"}</PreviewLabel>}
          <Visual f={f} />
        </div>
      </PageHero>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{f.detailEyebrow ?? "In detail"}</span>
            <h2>{f.detailTitle ?? "How it works."}</h2>
          </div>
          <div className={s.layout}>
            <SectionList items={sections} />
            <aside className={s.aside}>
              {f.guardrail && <Guardrail>{f.guardrail}</Guardrail>}
              <div className={`card ${s.asideCard}`}>
                <h3>{f.relatedTitle ?? "Related"}</h3>
                <ul role="list" className={s.related}>
                  {all
                    .filter((p) => p.slug !== f.slug)
                    .map((p) => (
                      <li key={p.slug}>
                        <Link href={`/features/${p.slug}`}>
                          {p.eyebrow} <ArrowRight aria-hidden />
                        </Link>
                      </li>
                    ))}
                  {(f.relatedLinks === undefined || f.relatedLinks === null ? [{ label: "Integrations", href: "/integrations" }] : f.relatedLinks).map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>
                        {l.label} <ArrowRight aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {f.showMcpConnections && <MCPConnections copy={shared.mcp} />}

      {!!f.faqs?.length && <FAQ items={f.faqs.map(({ q, a }) => ({ q, a }))} title={f.faqTitle ?? undefined} />}

      <CTASection
        title={f.closingTitle || `${f.cta}.`}
        body={f.closingBody ?? "We will show you what is available today and what is on the way."}
        primary={{ label: f.closingLabel || f.cta, href: f.closingHref || "/contact" }}
        secondary={f.closingSecondaryLabel === null || f.closingSecondaryLabel === "" ? undefined : { label: f.closingSecondaryLabel ?? "All features", href: f.closingSecondaryHref || "/features" }}
      />
    </>
  );
}
