import type { Metadata } from "next";
import Image from "next/image";
import { CTASection, ctaProps, HeroActions, PageHero } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { getIntegration } from "@/lib/cms";
import type { Section } from "@/lib/cms-section";
import type { Media } from "@/lib/cms-types";
import { breadcrumbList, crumbName, faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import { mediaUrl } from "@/lib/media";
import { resolveMissing } from "@/lib/missing";
import { seoFor } from "@/lib/seo-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const integration = await getIntegration(slug);
  return integration ? seoFor(integration.meta, `/integrations/${slug}`, integration.title) : {};
}

/** Setup guide for an integration with "Own page" on. The MCP guide keeps its coded route. */
export default async function IntegrationPage({ params }: Props) {
  const { slug } = await params;
  const integration = await getIntegration(slug);
  if (!integration) return resolveMissing(`/integrations/${slug}`);
  const hero = (integration.hero ?? {}) as Section;
  const faqs = (integration.faqs ?? []).map(({ q, a }) => ({ q, a }));
  return (
    <>
      <PageSchema meta={integration.meta} path={`/integrations/${slug}`} name={integration.title} />
      <JsonLd data={[breadcrumbList([{ name: "Home", path: "/" }, { name: "Integrations", path: "/integrations" }, { name: crumbName(integration.meta, integration.title), path: `/integrations/${slug}` }]), ...(faqs.length ? [faqPage(faqs)] : [])]} />
      <PageHero
        breadcrumbs={[{ label: "Integrations", href: "/integrations" }, { label: crumbName(integration.meta, integration.title) }]}
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? integration.title}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? integration.summary}
        actions={<HeroActions ctas={hero.ctas} />}
      />
      {!!integration.setupSteps?.length && (
        <section className="section section--white" aria-labelledby="setup">
          <div className="container">
            <h2 id="setup" className="text-[clamp(1.6rem,1.2rem+1.4vw,2.2rem)] font-bold text-navy">{integration.stepsTitle ?? "How to connect"}</h2>
            <ol className="mt-8 grid gap-12">
              {integration.setupSteps.map((step, i) => {
                const shot = typeof step.screenshot === "object" ? (step.screenshot as Media) : null;
                const src = mediaUrl(shot, "feature");
                return (
                  <li key={step.id ?? i} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
                    <div>
                      <p className="font-bold text-cobalt">{integration.stepLabel ?? "Step"} {i + 1}</p>
                      <h3 className="mt-1 text-[1.35rem] font-bold text-navy">{step.title}</h3>
                      <p className="mt-2 text-muted">{step.body}</p>
                    </div>
                    {shot && src && <Image src={src} alt={shot.alt} width={shot.width ?? 1280} height={shot.height ?? 800} sizes="(max-width: 1024px) 92vw, 640px" className="h-auto w-full rounded-lg bg-canvas ring-1 ring-line" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}
      {faqs.length > 0 && <FAQ items={faqs} title={integration.faqTitle ?? undefined} />}
      {integration.cta?.title ? <CTASection {...ctaProps(integration.cta as unknown as Section)} /> : <CTASection />}
    </>
  );
}
