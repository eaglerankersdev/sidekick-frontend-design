import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, ShieldCheck, ThumbsUp, Users } from "lucide-react";
import { getPage } from "@/lib/cms";
import { content, faqItems, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import { faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import { PageHero, CTASection, ctaProps } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("referrals")).meta, "/referrals");
}

/** Icons and illustrations stay in the order editors list the benefits and steps. */
const benefitIcons = [ThumbsUp, Gift, Users];
const stepArt = [
  { img: "02-customer-profile", w: 184 },
  { img: "03-share-referral", w: 182 },
  { img: "04-earn-rewards", w: 164 },
];

export default async function ReferralsPage() {
  const page = await getPage("referrals");
  const c = content(page, "referrals");
  const { hero, benefits: benefitCopy, steps: stepCopy, cta } = c as unknown as Record<string, Section>;
  const [primary, secondary] = hero.ctas ?? [];
  const benefits = (benefitCopy.items ?? []).map((b, i) => ({ icon: benefitIcons[i] ?? Gift, title: b.title, body: b.body }));
  const steps = (stepCopy.items ?? []).map((st, i) => ({ ...stepArt[i % stepArt.length], title: st.title, body: st.body }));
  return (
    <>
      <PageSchema meta={page.meta} path="/referrals" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
        actions={
          <>
            {primary && (
              <Link href={primary.href} className="btn btn--primary">
                {primary.label} <ArrowRight aria-hidden />
              </Link>
            )}
            {secondary && (
              <Link href={secondary.href} className="btn btn--ghost">
                {secondary.label}
              </Link>
            )}
            <p className="m-0 flex basis-full items-start gap-2 pt-2 text-[0.95rem] text-muted">
              <ShieldCheck aria-hidden className="mt-0.5 size-[18px] shrink-0 text-cobalt" />
              <span>{hero.note}</span>
            </p>
          </>
        }
      >
        <Image
          src="/illustrations/referrals/01-hero-laptop-referral.webp"
          alt="Illustration of a laptop with a referral link confirmed and a gift box"
          width={700}
          height={308}
          preload
          sizes="(max-width: 960px) 92vw, 620px"
          className="block h-auto w-full rounded-[28px] bg-canvas"
        />
      </PageHero>

      <section className="section section--white" aria-labelledby="referral-benefits">
        <div className="container">
          <h2 id="referral-benefits" className="sr-only">
            Why refer
          </h2>
          <ul role="list" className="grid gap-10 md:grid-cols-3 md:gap-12" data-reveal-stagger>
            {benefits.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-ice text-cobalt [&_svg]:size-6">
                  <Icon aria-hidden />
                </span>
                <div>
                  <h3 className="text-xl leading-snug">{title}</h3>
                  <p className="mt-1.5 text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="how-it-works" className="section scroll-mt-[calc(var(--header-h)+24px)]" aria-labelledby="how-heading">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{stepCopy.eyebrow}</span>
            <h2 id="how-heading">{stepCopy.title}</h2>
          </div>
          <ol role="list" className="grid gap-6 md:grid-cols-3" data-reveal-stagger>
            {steps.map((st) => (
              <li key={st.title} className="flex flex-col rounded-[28px] bg-white p-7 sm:p-8">
                <div className="mb-6 grid h-[120px] place-items-center rounded-[20px] bg-canvas">
                  <Image src={`/illustrations/referrals/${st.img}.webp`} alt="" width={st.w} height={90} sizes={`${st.w}px`} className="h-auto [mask-image:radial-gradient(ellipse_at_center,#000_62%,transparent_98%)]" />
                </div>
                <h3 className="text-xl leading-snug">{st.title}</h3>
                <p className="mt-2 text-muted">{st.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {!!c.faqs?.length && <JsonLd data={faqPage(faqItems(c.faqs))} />}

      <FAQ items={faqItems(c.faqs)} title={c.faqTitle ?? undefined} />

      <CTASection {...ctaProps(cta)} />
    </>
  );
}
