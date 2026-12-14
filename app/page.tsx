import { CrmScreen } from "@/components/marketing/CrmScreen";
import { ResponsiveCarousel } from "@/components/marketing/ResponsiveCarousel";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Users, ShieldCheck, Sparkles, Globe, Check, BriefcaseBusiness, Palette, Play, CalendarCheck, Inbox } from "lucide-react";
import { MCPConnections } from "@/components/marketing/MCPConnections";
import { HeroParallax } from "@/components/marketing/HeroParallax";
import { HeroField } from "@/components/marketing/HeroField";
import { HeroMascot } from "@/components/marketing/HeroMascot";
import { WorkflowJourney } from "@/components/marketing/WorkflowJourney";
import { IndustrySwitcher } from "@/components/marketing/IndustrySwitcher";
import { CTASection, FeatureStatusBadge, ctaProps } from "@/components/marketing/ui";
import { Browser, Phone, JobPhoneMock, PreviewLabel } from "@/components/mocks/Mocks";
import { IndustryMarquee } from "@/components/marketing/IndustryMarquee";
import { Testimonials } from "@/components/marketing/Testimonials";
import { planCopy as plans } from "@/content/pricing";
import { pricingVisible } from "@/lib/pricing";
import { getPage, getShared, listIndustries, listTestimonials } from "@/lib/cms";
import { content, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import { absolute, JsonLd, PageSchema } from "@/lib/jsonld";
import { getSettings } from "@/lib/cms";
import { mediaUrl } from "@/lib/media";
import type { Media } from "@/lib/cms-types";
import s from "./home.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("home")).meta, "/");
}

export default async function HomePage() {
  const showPlans = pricingVisible();
  const [page, industries, testimonials, shared, settings] = await Promise.all([getPage("home"), listIndustries(), listTestimonials(), getShared(), getSettings()]);
  const c = content(page, "home");
  const { hero, heroStatus, audiences, workflow, workflowSteps, industries: ind, leads, ai, office, website, proposals, plans: plansCopy, cta } = c as Record<string, Section>;
  const org = settings.organizationName ?? "SideKick CRM";
  const sameAs = (settings.socialProfiles ?? []).map((p) => p.url);
  return (
    <>
      <PageSchema meta={page.meta} path="/" name={page.title} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: org,
            url: absolute("/"),
            logo: mediaUrl(settings.logo as Media | null) ?? absolute("/brand/sidekick-crm-logo.png"),
            ...(sameAs.length ? { sameAs } : {}),
          },
          { "@context": "https://schema.org", "@type": "WebSite", name: settings.siteName ?? org, url: absolute("/") },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "SideKick CRM",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            description: c.hero?.body ?? undefined,
            url: absolute("/"),
          },
        ]}
      />
      <HeroParallax className={s.hero}>
        <div className={s.heroBg} aria-hidden><HeroField /></div>
        <div className={`container ${s.heroInner}`}>
          <div className={s.heroCopy} data-hero-layer="copy">
            <div className={s.heroIntro}>
            <span className={s.kicker}>{hero.eyebrow}</span>
            <h1>{hero.title}<br /><span>{hero.accent}</span></h1>
            <p className="lead">{hero.body}</p>
            </div>
            <div className={s.heroControls}>
            <div className="btn-row">
              <Link href={hero.ctas![0].href} className="btn btn--primary">{hero.ctas![0].label} <ArrowRight aria-hidden /></Link>
              {hero.ctas?.[1] && <Link href={hero.ctas[1].href} className={`btn btn--ghost ${s.watch}`}><Play aria-hidden /> {hero.ctas[1].label}</Link>}
            </div>
            <ul role="list" className={s.heroFacts}>
              {hero.items?.map((it) => <li key={it.title}><Check aria-hidden /> {it.title}</li>)}
            </ul>
            </div>
          </div>
          <div className={s.heroVisual}>
            <div className={s.heroOrbit} data-hero-layer="backdrop" aria-hidden />
            <div className={s.heroBrowser} data-hero-layer="workspace">
              <HeroMascot className={s.mascot} />
              <Browser url="Your SideKick workspace"><CrmScreen screen="dashboard" preload /></Browser>
            </div>
            <div className={s.heroPhone} data-hero-layer="phone"><Phone><JobPhoneMock /></Phone></div>
            <div className={s.heroState} data-hero-layer="status"><span><CalendarCheck aria-hidden /></span><div><strong>{heroStatus.title}</strong><small>{heroStatus.body}</small></div></div>
            <span className={s.heroLabel}><PreviewLabel /></span>
          </div>
        </div>
      </HeroParallax>
      <IndustryMarquee items={industries.map(ind => ({ name: ind.navName, icon: ind.icon }))} />
      <div className={`container ${s.audiences}`}>
        {audiences.items?.map((a, i) => {
          const Icon = i === 0 ? BriefcaseBusiness : Palette;
          return <Link key={a.title} href={a.href ?? "/contact"}><Icon aria-hidden /><span><strong>{a.title}</strong><small>{a.detail}</small></span><ArrowRight aria-hidden /></Link>;
        })}
      </div>

      {/* 2. One connected workflow */}
      <section className="section" id="workflow">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{workflow.eyebrow}</span>
            <h2>
              {workflow.title} <span className="grad-text">{workflow.accent}</span>
            </h2>
            <p>{workflow.body}</p>
          </div>
          <WorkflowJourney steps={workflowSteps.items ?? []} />
        </div>
      </section>

      {/* 3. Five industries */}
      <section className="section section--white" id="industries">
        <div className="container">
          <div className={s.industryHeading}>
            <div className="section-head"><span className="eyebrow">{ind.eyebrow}</span><h2>{ind.title}<br />{ind.accent}</h2><p>{ind.body}</p></div>
            <Image src="/illustrations/service-neighborhood.webp" alt="" width={1200} height={800} sizes="(max-width: 960px) 100vw, 550px" className={s.neighborhood} data-scroll-visual />
          </div>
          <IndustrySwitcher industries={industries} shared={shared} />
          <p className={s.industryMore}>{ind.note} {ind.ctas?.[0] && <Link href={ind.ctas[0].href} className="text-link">{ind.ctas[0].label} <ArrowRight aria-hidden /></Link>}</p>
        </div>
      </section>

      {/* 4. Keep every lead organized */}
      <section className="section">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">{leads.eyebrow}</span>
            <h2>{leads.title}</h2>
            <p className="lead">{leads.body}</p>
            <ul role="list" className="check-list">
              {leads.items?.map((it) => (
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
            <div className={s.leadVisual} data-scroll-visual>
              <Browser url="crm.sidekickgrp.com/leads">
                <CrmScreen screen="leads" />
              </Browser>
              <div className={s.floatCard}>
                <Users aria-hidden />
                <span>
                  <strong>Assigned to Crew A</strong>
                  <em>Status: Quote prepared</em>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. AI that recommends, you decide */}
      <section className="section section--ice">
        <div className="container split split--flip">
          <div data-reveal>
            <span className="eyebrow">
              {ai.eyebrow} <FeatureStatusBadge feature="aiSuggestions" />
            </span>
            <h2>{ai.title}</h2>
            <p className="lead">{ai.body}</p>
            {ai.ctas?.[0] && (
              <Link href={ai.ctas[0].href} className="text-link" style={{ marginTop: 24 }}>
                {ai.ctas[0].label} <ArrowRight aria-hidden />
              </Link>
            )}
          </div>
          <div data-reveal="scale">
            <CrmScreen screen="assistant" />
          </div>
        </div>
      </section>

      <MCPConnections copy={shared.mcp} />

      {/* 6. Office to field */}
      <section className="section section--navy">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">{office.eyebrow}</span>
            <h2>{office.title}</h2>
            <p className="lead">{office.body}</p>
            <ul role="list" className="check-list">
              {office.items?.map((it) => (
                <li key={it.title}>
                  <Check aria-hidden />
                  <span>{it.title}</span>
                </li>
              ))}
            </ul>
            <div className="btn-row" style={{ marginTop: 28 }}>
              {office.ctas?.[0] && (
                <Link href={office.ctas[0].href} className="btn btn--light">
                  {office.ctas[0].label} <ArrowRight aria-hidden />
                </Link>
              )}
              <FeatureStatusBadge feature="mobileApp" />
            </div>
          </div>
          <div className={s.parity} data-reveal="scale">
            <div className={s.parityBrowser}>
              <Browser url="crm.sidekickgrp.com/jobs/driveway-clean">
                <div className={s.parityJob}>
                  <span className={s.parityKicker}>Job SK-1042 · Pressure Washing</span>
                  <strong>Driveway + walkway clean</strong>
                  <span className={s.parityStage}>
                    Stage: <b>Washing</b> · Crew A
                  </span>
                  <span className={s.parityBar}>
                    <i style={{ width: "62%" }} />
                  </span>
                </div>
              </Browser>
            </div>
            <div className={s.parityPhone}>
              <Phone>
                <JobPhoneMock />
              </Phone>
            </div>
            <span className={s.syncPill}>
              <ShieldCheck aria-hidden /> One shared record
            </span>
          </div>
        </div>
      </section>

      {/* 7. Your brand online */}
      <section className="section">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">
              {website.eyebrow} <FeatureStatusBadge feature="websiteBuilder" />
            </span>
            <h2>{website.title}</h2>
            <p className="lead">{website.body}</p>
            {website.ctas?.[0] && (
              <Link href={website.ctas[0].href} className="text-link" style={{ marginTop: 24 }}>
                {website.ctas[0].label} <ArrowRight aria-hidden />
              </Link>
            )}
          </div>
          <div data-reveal="scale">
            <CrmScreen screen="builder" />
          </div>
        </div>
      </section>

      {/* 8. Proposals */}
      <section className="section section--white">
        <div className="container split split--flip">
          <div data-reveal>
            <span className="eyebrow">
              {proposals.eyebrow} <FeatureStatusBadge feature="proposalEditor" />
            </span>
            <h2>{proposals.title}</h2>
            <p className="lead">{proposals.body}</p>
            <div className={s.badges}>
              {proposals.items?.map((b) => (
                <span key={b.title}>
                  <Globe aria-hidden /> {b.title}
                </span>
              ))}
            </div>
            {proposals.ctas?.[0] && (
              <Link href={proposals.ctas[0].href} className="text-link" style={{ marginTop: 24 }}>
                {proposals.ctas[0].label} <ArrowRight aria-hidden />
              </Link>
            )}
          </div>
          <div data-reveal="scale">
            <CrmScreen screen="proposal" />
          </div>
        </div>
      </section>

      <Testimonials items={testimonials.map((t) => ({ id: String(t.id), name: t.name, role: t.role ?? "", company: t.company ?? "", quote: t.quote }))} heading={shared.testimonials} preview={testimonials.some((t) => t.kind === "demo")} />

      {/* 9. Plans for 1, 2 or 3 services (hidden while pricing is not public) */}
      {showPlans && (
      <section className="section">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">{plansCopy.eyebrow}</span>
            <h2>{plansCopy.title}</h2>
            <p>{plansCopy.body}</p>
          </div>
          <ResponsiveCarousel className={s.workspaces} label="Service workspaces">
            {plans.map((p) => (
              <div key={p.key} className={`card card--hover ${s.wsCard} ${p.featured ? s.wsFeatured : ""}`}>
                <span className={s.wsCount}>{p.workspaces}</span>
                <h3>
                  {p.workspaces} service workspace{p.workspaces > 1 ? "s" : ""}
                </h3>
                <p>{p.tagline}</p>
                <div className={s.wsBlocks} aria-hidden>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <i key={i} className={i < p.workspaces ? s.wsOn : ""} />
                  ))}
                </div>
                <span className="muted" style={{ fontSize: "0.85rem" }}>
                  {p.name}
                </span>
              </div>
            ))}
          </ResponsiveCarousel>
          <div className={s.plansCta} data-reveal>
            {plansCopy.ctas?.[0] && (
              <Link href={plansCopy.ctas[0].href} className="btn btn--ghost">
                {plansCopy.ctas[0].label} <ArrowRight aria-hidden />
              </Link>
            )}
            <span className="muted">{plansCopy.note}</span>
          </div>
        </div>
      </section>
      )}

      {/* 10. Final navy CTA */}
      <CTASection {...ctaProps(cta)} />
    </>
  );
}
