import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info, Layers3, UserPlus } from "lucide-react";
import { PageHero, CTASection, FeatureStatusBadge, ctaProps } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { ResponsiveCarousel } from "@/components/marketing/ResponsiveCarousel";
import { BrandLogo } from "@/components/marketing/BrandLogo";
import { AddOns, CompareTable, PlanCards } from "@/components/marketing/PricingPlans";
import { btnGhost, btnPrimary, section, wrap } from "@/components/marketing/tw";
import { getPage } from "@/lib/cms";
import { content, faqItems, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import { faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import { getPricing, pricingVisible } from "@/lib/pricing";
import { parseRef } from "@/lib/signup";

// Always render on request: a build-time API hiccup must not freeze "prices unavailable" into the page.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("pricing")).meta, "/pricing");
}

const fine = "mt-7 flex max-w-[820px] items-start gap-2.5 text-[0.9rem] text-muted [&_svg]:mt-0.5 [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:text-cobalt";

type PricingCopy = Record<"hero" | "workspace" | "compare" | "providers" | "soonHero" | "soonCard" | "cta", Section>;

const providerIcons = [<BrandLogo key="s" brand="stripe" />, <BrandLogo key="e" brand="gmail" />, <BrandLogo key="c" brand="callrail" />];
const providerStatus = ["stripeInvoices", "emailSender", "callRail"] as const;

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const ref = parseRef((await searchParams).ref);
  const page = await getPage("pricing");
  const c = content(page, "pricing");
  const copy = c as unknown as PricingCopy;
  if (!pricingVisible()) return <PricingSoon copy={copy} referralCode={ref} />;
  const pricing = await getPricing();
  const { hero, workspace, compare, providers, cta } = copy;

  return (
    <>
      <PageSchema meta={page.meta} path="/pricing" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
        align="center"
        actions={<TwActions ctas={hero.ctas} />}
      />

      {/* 1. Plans (live prices from the SideKick API) */}
      <section id="plans" aria-label="Plans" className={`${section} bg-white pt-10!`}>
        <div className={wrap}>
          {ref ? (
            <p role="status" className="mx-auto mb-8 flex max-w-[640px] items-start gap-2.5 rounded-md bg-ice px-4 py-3.5 text-navy [&>svg]:mt-0.5 [&>svg]:size-[18px] [&>svg]:shrink-0 [&>svg]:text-cobalt">
              <UserPlus aria-hidden />
              <span>
                <b>A SideKick customer referred you.</b> Pick a plan and code {ref} goes with you to checkout.
              </span>
            </p>
          ) : null}
          <PlanCards pricing={pricing} referralCode={ref} />
          {pricing ? (
            <p className={fine}>
              <Info aria-hidden /> Prices in {pricing.currency.toUpperCase()}, billed monthly. Plans are bought and managed on the web.
            </p>
          ) : (
            <p className={fine} role="status">
              <Info aria-hidden /> Live prices are unavailable right now. Talk to sales and we will share current pricing.
            </p>
          )}
          {pricing && (
            <p className="mt-2 text-[0.95rem] text-muted">
              Already a SideKick customer?{" "}
              <Link href="/checkout/upgrade" className="inline-flex min-h-11 items-center font-bold text-cobalt underline-offset-4 hover:underline">
                Upgrade your plan
              </Link>
            </p>
          )}
          <AddOns pricing={pricing} />
        </div>
      </section>

      {/* 2. What a workspace means */}
      <section className={`${section} bg-canvas`}>
        <div className={`${wrap} grid items-center gap-7 sm:gap-[clamp(40px,6vw,88px)] lg:grid-cols-[1fr_1.08fr]`}>
          <div data-reveal>
            <h2 className="text-h2 max-sm:text-[clamp(1.85rem,7.8vw,2.4rem)] max-sm:leading-[1.15]">{workspace.title}</h2>
            <p className="mt-[18px] text-lead leading-[1.55]">{workspace.body}</p>
            <p className="mt-3 text-lead leading-[1.55]">{workspace.body2}</p>
          </div>
          <div className="grid gap-3.5 rounded-xl bg-white p-5 shadow-md ring-1 ring-line" data-reveal="scale" aria-hidden>
            <div className="grid gap-0.5 rounded-md bg-navy px-[18px] py-4 font-bold text-white">
              <span>Your business</span>
              <small className="font-semibold text-navy-soft">Staff · roles · trucks · equipment · reporting</small>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {(["Basic and up", "Growth and up", "Enterprise"] as const).map((tier, i) => (
                <div
                  key={tier}
                  className={`grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 gap-y-0.5 rounded-md bg-canvas px-3 py-3.5 text-[0.85rem] ring-1 sm:grid-cols-1 sm:justify-items-center sm:text-center ${
                    i === 0 ? "ring-light-blue" : "ring-line"
                  }`}
                >
                  <Layers3 className="row-span-3 size-[22px] self-center text-cobalt sm:row-span-1" />
                  <strong>Workspace {i + 1}</strong>
                  <small className="text-muted">Leads · quotes · jobs</small>
                  <em className="mt-1 w-fit rounded-full bg-ice px-2 py-0.5 text-[0.7rem] font-bold text-cobalt not-italic">{tier}</em>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Compare (live data only; never placeholder numbers) */}
      {pricing && (
        <section className={`${section} bg-white`} aria-labelledby="compare-title">
          <div className={wrap}>
            <div className="mb-[clamp(28px,5vw,64px)] max-w-[760px]">
              <h2 id="compare-title" className="text-h2 max-sm:text-[clamp(1.85rem,7.8vw,2.4rem)] max-sm:leading-[1.15]">
                {compare.title}
              </h2>
              <p className="mt-[18px] text-lead leading-[1.55]">{compare.body}</p>
            </div>
            <div data-reveal>
              <CompareTable pricing={pricing} />
            </div>
          </div>
        </section>
      )}

      {/* 4. Provider integrations */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{providers.eyebrow}</span>
            <h2>{providers.title}</h2>
            <p>{providers.body}</p>
          </div>
          <ResponsiveCarousel className="grid grid--3" label="Provider integrations">
            {(providers.items ?? []).map((p, i) => ({ icon: providerIcons[i], title: p.title, body: p.body ?? "", f: providerStatus[i] })).map((c) => (
              <div key={c.title} className="card card--hover">
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "flex-start" }}>
                  {c.icon}
                  <FeatureStatusBadge feature={c.f} />
                </div>
                <h3 style={{ marginTop: 20 }}>{c.title}</h3>
                <p>{c.body}</p>
              </div>
            ))}
          </ResponsiveCarousel>
          <p className={fine} data-reveal>
            <Info aria-hidden /> {providers.note}
          </p>
        </div>
      </section>

      {!!c.faqs?.length && <JsonLd data={faqPage(faqItems(c.faqs))} />}

      <FAQ items={faqItems(c.faqs)} title={c.faqTitle ?? undefined} />

      <CTASection {...ctaProps(cta)} />
    </>
  );
}

/** Production view until plans are public: no plan cards, prices or checkout links. */
// While online checkout is closed, a referral link still keeps the code: the new business adds it in the CRM before paying.
function PricingSoon({ copy, referralCode }: { copy: PricingCopy; referralCode: string | null }) {
  const { soonHero, soonCard } = copy;
  return (
    <>
      <PageHero
        eyebrow={soonHero.eyebrow ?? undefined}
        title={soonHero.title ?? ""}
        accent={soonHero.accent ?? undefined}
        intro={soonHero.body ?? ""}
        align="center"
        actions={<TwActions ctas={soonHero.ctas} />}
      />
      <section className={`${section} bg-white pt-10!`} aria-label="Pricing availability">
        <div className={wrap}>
          <div className="mx-auto grid max-w-[720px] justify-items-center gap-4 rounded-[28px] bg-canvas px-6 py-12 text-center sm:px-12" role="status">
            <span className="grid size-14 place-items-center rounded-2xl bg-ice text-cobalt [&_svg]:size-7">
              <Info aria-hidden />
            </span>
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] leading-tight">{soonCard.title}</h2>
            <p className="max-w-[52ch] text-lead leading-[1.55]">{soonCard.body}</p>
            {referralCode ? (
              <p className="flex max-w-[52ch] items-start gap-2.5 rounded-md bg-white px-4 py-3.5 text-left text-navy ring-1 ring-line [&>svg]:mt-0.5 [&>svg]:size-[18px] [&>svg]:shrink-0 [&>svg]:text-cobalt">
                <UserPlus aria-hidden />
                <span>
                  <b>A SideKick customer referred you with code {referralCode}.</b> Keep it: once your account is set up, add it on the
                  Referrals page in SideKick before your first payment.
                </span>
              </p>
            ) : null}
            {soonCard.ctas?.[0] && (
              <Link href={soonCard.ctas[0].href} className={`${btnPrimary} mt-2`}>
                {soonCard.ctas[0].label} <ArrowRight aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

/** Hero buttons in the Tailwind styling this page uses. */
function TwActions({ ctas }: { ctas?: { label: string; href: string }[] | null }) {
  const [primary, secondary] = ctas ?? [];
  return (
    <>
      {primary && (
        <Link href={primary.href} className={btnPrimary}>
          {primary.label} <ArrowRight aria-hidden />
        </Link>
      )}
      {secondary && (
        <Link href={secondary.href} className={btnGhost}>
          {secondary.label}
        </Link>
      )}
    </>
  );
}
