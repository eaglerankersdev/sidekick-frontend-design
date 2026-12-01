import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, ShieldCheck, ThumbsUp, Users } from "lucide-react";
import { PageHero, FAQ, CTASection } from "@/components/marketing/ui";

export const metadata: Metadata = {
  title: "Customer Referrals | SideKick CRM",
  description:
    "Already using SideKick CRM to run your service business? Introduce another service business and earn rewards for eligible referrals.",
  alternates: { canonical: "/referrals" },
};

const ASK = "/contact?topic=referral";

const benefits = [
  { icon: ThumbsUp, title: "Share what works", body: "Recommend the CRM you already use to manage your service business." },
  { icon: Gift, title: "Get rewarded", body: "Earn rewards for eligible referrals under the referral program terms." },
  { icon: Users, title: "Support your network", body: "Help other service businesses discover a more connected way to manage their work." },
];

const steps = [
  {
    img: "02-customer-profile",
    w: 184,
    title: "Be a SideKick customer",
    body: "The referral program is exclusively for service-provider businesses that already use SideKick CRM.",
  },
  {
    img: "03-share-referral",
    w: 182,
    title: "Recommend SideKick",
    body: "Know another service business that could benefit from SideKick? Introduce them to our CRM through the approved referral process.",
  },
  {
    img: "04-earn-rewards",
    w: 164,
    title: "Earn eligible rewards",
    body: "When your referral meets the program requirements, you can earn a reward. Qualification criteria and reward details are governed by the referral program terms.",
  },
];

const faqs = [
  {
    q: "Who can participate?",
    a: "Existing SideKick CRM service-provider business customers. The referral program is not open to the general public or independent affiliates.",
  },
  {
    q: "Do I need to be a SideKick CRM customer?",
    a: "Yes. You must already be a service-provider business customer to participate. Simply visiting this page or signing up as a referrer does not qualify you.",
  },
  {
    q: "How do I refer another business?",
    a: "Contact us about customer referrals. The approved referral submission process will be made available when the program is launched.",
  },
  {
    q: "How much can I earn?",
    a: "Reward amounts and qualifying referral requirements have not yet been finalized. They will be communicated in the official program terms before participation opens.",
  },
  {
    q: "When are rewards paid?",
    a: "Payout timing, verification requirements and any applicable conditions will be specified in the official referral program terms.",
  },
  {
    q: "Is this the same as the white-label partner program?",
    a: "No. Customer referrals reward eligible introductions from existing service-provider customers. White-label partnerships are a separate offering.",
  },
];

export default function ReferralsPage() {
  return (
    <>
      <PageHero
        eyebrow="Exclusive to SideKick CRM customers"
        title="Refer businesses."
        accent="Earn rewards."
        intro="Already using SideKick CRM to run your service business? Introduce another service business to the CRM you know and trust, and earn rewards for eligible referrals."
        actions={
          <>
            <Link href={ASK} className="btn btn--primary">
              Ask about referrals <ArrowRight aria-hidden />
            </Link>
            <Link href="#how-it-works" className="btn btn--ghost">
              See how it works
            </Link>
            <p className="m-0 flex basis-full items-start gap-2 pt-2 text-[0.95rem] text-muted">
              <ShieldCheck aria-hidden className="mt-0.5 size-[18px] shrink-0 text-cobalt" />
              <span>
                Available exclusively to service-provider businesses that are existing SideKick CRM customers. Referral rewards are subject to
                the program terms.
              </span>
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
            <span className="eyebrow">How it works</span>
            <h2 id="how-heading">Three steps from customer to referral.</h2>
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

      <FAQ items={faqs} />

      <CTASection
        title="Good connections. Great opportunities."
        body="Already a SideKick customer? Help another service business discover the CRM you use every day."
        primary={{ label: "Ask about referrals", href: ASK }}
      />
    </>
  );
}
