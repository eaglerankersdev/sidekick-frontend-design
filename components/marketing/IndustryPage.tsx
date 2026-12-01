import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { industries, industryBySlug, type IndustrySlug } from "@/content/industries";
import { PageHero, SectionList, CTASection } from "./ui";
import { NavIcon } from "./NavIcon";
import { Browser, PreviewLabel } from "@/components/mocks/Mocks";
import Image from "next/image";
import { CrmScreen, industryScreen, type CrmScreenName } from "./CrmScreen";
import s from "./IndustryPage.module.css";

/** Second real screen per industry for the "how it works" aside, from the same workspace as the hero. */
const asideScreen: Partial<Record<IndustrySlug, CrmScreenName>> = {
  "pressure-washing": "dashboard",
  "concrete-sealing": "concrete",
  "junk-removal": "junkSchedule",
  towing: "towJobs",
  painting: "paintSchedule",
};

function HeroVisual({ slug }: { slug: IndustrySlug }) {
  const screen = industryScreen[slug];
  if (!screen) {
    return <Image src={`/images/industries/${slug}.svg`} alt="" width={800} height={500} preload sizes="(max-width: 960px) 92vw, 620px" className="block h-auto w-full rounded-[28px]" />;
  }
  return (
    <Browser url={`app.sidekickcrm.com/${slug}`}>
      <CrmScreen screen={screen} preload />
    </Browser>
  );
}

export function IndustryPage({ slug }: { slug: IndustrySlug }) {
  const ind = industryBySlug(slug);
  const others = industries.filter((i) => i.slug !== slug);
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Industries", href: "/industries" }, { label: ind.name }]}
        eyebrow={`${ind.name} CRM`}
        title={ind.heroTitle}
        accent={ind.heroAccent}
        intro={ind.intro}
        actions={
          <>
            <Link href="/contact" className="btn btn--primary">
              {ind.cta} <ArrowRight aria-hidden />
            </Link>
            <Link href="/features" className="btn btn--ghost">
              Explore Features
            </Link>
          </>
        }
      >
        <div className={s.heroVisual}>
          {industryScreen[slug] && <PreviewLabel>{`Real screen · ${ind.name} demo workspace`}</PreviewLabel>}
          <HeroVisual slug={slug} />
        </div>
      </PageHero>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2>The {ind.name.toLowerCase()} workflow, step by step.</h2>
          </div>
          <div className={s.layout}>
            <SectionList items={ind.sections} />
            <aside className={s.aside}>
              <div className={s.asideCard}>
                {asideScreen[slug] && (
                  <>
                    <PreviewLabel>Workspace preview</PreviewLabel>
                    <Browser url={`app.sidekickcrm.com/${ind.slug}`}>
                      <CrmScreen screen={asideScreen[slug]!} />
                    </Browser>
                  </>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">More industries</span>
            <h2>Same foundation, other setups.</h2>
          </div>
          <div className="grid grid--4" data-reveal-stagger>
            {others.map((o) => (
              <Link key={o.slug} href={`/industries/${o.slug}`} className="card card--hover">
                <span className="icon-tile">
                  <NavIcon name={o.icon} />
                </span>
                <h3>{o.name}</h3>
                <p>{o.cardBlurb}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CTASection title={`See ${ind.name.toLowerCase()} in SideKick.`} body="A walkthrough of your workflow, with your services in mind." primary={{ label: ind.cta, href: "/contact" }} />
    </>
  );
}
