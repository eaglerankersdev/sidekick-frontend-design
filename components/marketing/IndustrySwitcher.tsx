"use client";

/**
 * Signature interaction #2: five-niche switcher.
 * Accessible tabs (roving focus, arrow keys), GSAP cross-fade of the preview.
 */
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import type { Industry, SharedSection } from "@/lib/cms-types";
import { industryCardImage, OTHER_SERVICES } from "@/lib/media";
import { NavIcon } from "./NavIcon";
import { PreviewLabel } from "@/components/mocks/Mocks";
import { CrmScreen, type CrmScreenName } from "./CrmScreen";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./IndustrySwitcher.module.css";

type Tab = {
  key: string; navName: string; icon: string; eyebrow: string; title: string; accent: string; blurb: string;
  facts: [string, string][]; href: string; cta: string; photo: string; screen: CrmScreenName | null;
};

const toTab = (ind: Industry, formLabel: string): Tab => ({
  key: ind.slug, navName: ind.navName, icon: ind.icon, eyebrow: ind.heroEyebrow || `${ind.name} CRM`, title: ind.heroTitle, accent: ind.heroAccent ?? "",
  blurb: ind.cardBlurb,
  facts: [[formLabel, (ind.formFields ?? []).map((f) => f.text).join(" · ")], [ind.stagesAreExamples ? "Example stages" : "Workflow stages", (ind.stages ?? []).map((st) => st.text).join(" → ")]],
  href: `/industries/${ind.slug}`, cta: ind.switcherButton || `See ${ind.navName} CRM`, photo: industryCardImage(ind), screen: (ind.heroScreen as CrmScreenName | null | undefined) ?? null,
});

type Other = NonNullable<SharedSection["otherServices"]>;
const otherTab = (o: Other | null | undefined): Tab | null =>
  o?.show === false
    ? null
    : {
        key: "other",
        navName: o?.tabLabel ?? "Other services",
        icon: "sparkles",
        eyebrow: o?.eyebrow ?? "Any service business",
        title: o?.title ?? "Your services,",
        accent: o?.accent ?? "set up with you.",
        blurb: o?.blurb ?? "Describe what you do and SideKick suggests services and how to measure them, built from the same CRM blocks. You review every suggestion.",
        facts: [
          [o?.fact1Label ?? "How it starts", o?.fact1Text ?? "Describe your services in a sentence or two"],
          [o?.fact2Label ?? "You stay in control", o?.fact2Text ?? "Every suggestion needs your price before it is added as a draft"],
        ],
        href: o?.buttonHref || "/contact",
        cta: o?.buttonLabel ?? "Talk to us",
        photo: "/images/industries/other-services.svg",
        screen: "otherJobs",
      };

export function IndustrySwitcher({ industries, shared }: { industries: Industry[]; shared?: SharedSection | null }) {
  // Once the "Other services" industry page exists, its own tab replaces the shared one.
  const other = industries.some((i) => i.slug === OTHER_SERVICES) ? null : otherTab(shared?.otherServices);
  const formLabel = shared?.labels?.switcherFormLabel ?? "Request form asks for";
  const tabs = [...industries.map((i) => toTab(i, formLabel)), ...(other ? [other] : [])];
  const [idx, setIdx] = useState(0);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!panel.current || prefersReducedMotion()) return;
    const items = panel.current.querySelectorAll(`.${s.anim}`);
    const animation = gsap.fromTo(items, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.06, overwrite: true });
    return () => { animation.kill(); gsap.set(items, { clearProps: "opacity,transform" }); };
  }, [idx]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = tabs.length;
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % n;
    else if (e.key === "ArrowLeft") next = (idx - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    setIdx(next);
    tabRefs.current[next]?.focus();
  };

  const t = tabs[idx];

  return (
    <div className={s.wrap}>
      <div role="tablist" aria-label="Industries" className={`${s.tabs} no-scrollbar`} onKeyDown={onKey}>
        {tabs.map((it, i) => (
          <button
            key={it.key}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={idx === i}
            aria-controls={`${id}-panel`}
            tabIndex={idx === i ? 0 : -1}
            className={`${s.tab} ${idx === i ? s.tabActive : ""}`}
            onClick={() => setIdx(i)}
            type="button"
          >
            <NavIcon name={it.icon} />
            {it.navName}
          </button>
        ))}
      </div>

      <div ref={panel} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${idx}`} className={s.panel}>
        <div className={s.copy}>
          <span className={`eyebrow ${s.anim}`}>{t.eyebrow}</span>
          <h3 className={s.anim}>
            {t.title} <span className="grad-text">{t.accent}</span>
          </h3>
          <p className={`lead ${s.anim}`}>{t.blurb}</p>
          <ul role="list" className={`${s.facts} ${s.anim}`}>
            {t.facts.map(([label, text]) => (
              <li key={label}>
                <strong>{label}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <Link href={t.href} className={`btn btn--primary ${s.anim}`}>
            {t.cta} <ArrowRight aria-hidden />
          </Link>
        </div>
        <div className={s.visual}>
          {t.screen ? (
            <div className={`${s.visualInner} ${s.anim}`}>
              <PreviewLabel>Real SideKick screen</PreviewLabel>
              <CrmScreen key={t.key} screen={t.screen} />
            </div>
          ) : (
            <div className={s.servicePhoto}><Image key={t.key} src={t.photo} alt={`${t.navName} service work`} width={800} height={500} sizes="(max-width: 960px) 90vw, 520px" /></div>
          )}
        </div>
      </div>
    </div>
  );
}
