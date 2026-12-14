import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { ArrowRight, CalendarCheck, MailCheck, ShieldCheck } from "lucide-react";
import { getPage } from "@/lib/cms";
import { content, faqItems, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { DemoLeadForm } from "@/components/marketing/DemoLeadForm";
import { section, textLink, wrap } from "@/components/marketing/tw";
import { faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import { parsePlanKey } from "@/lib/pricing";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("contact")).meta, "/contact");
}

const noteIcons = [<CalendarCheck key="c" aria-hidden />, <MailCheck key="m" aria-hidden />, <ShieldCheck key="s" aria-hidden />];

/** Links the words "privacy policy" in an editor's note, as the coded note did. */
function linkPrivacy(text: string) {
  const [before, after] = text.split("privacy policy");
  if (after === undefined) return text;
  return (
    <>
      {before}
      <Link href="/privacy" className="font-bold text-cobalt underline-offset-4 hover:underline">
        privacy policy
      </Link>
      {after}
    </>
  );
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ audience?: string; industry?: string; plan?: string | string[]; topic?: string }> }) {
  const sp = await searchParams;
  const page = await getPage("contact");
  const c = content(page, "contact");
  const { hero, notes: notesCopy } = c as unknown as Record<string, Section>;
  const notes = (notesCopy.items ?? []).map((n, i) => ({ icon: noteIcons[i], title: n.title, body: linkPrivacy(n.body ?? "") }));
  return (
    <>
      <PageSchema meta={page.meta} path="/contact" name={page.title} />
      <PageHero
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        accent={hero.accent ?? undefined}
        intro={hero.body ?? ""}
      />

      <section className={`${section} bg-white pt-10!`}>
        <div className={`${wrap} grid items-start gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-14`}>
          <div className="min-w-0" data-reveal>
            <DemoLeadForm
              defaultAudience={sp.audience === "reseller" ? "reseller" : "provider"}
              defaultIndustry={sp.industry}
              defaultPlan={parsePlanKey(sp.plan)}
              defaultMessage={sp.topic === "referral" ? "We are an existing SideKick CRM customer and would like to ask about referring another service business." : undefined}
              idempotencyKey={randomUUID()}
              labels={(c as { form?: Record<string, string | null> }).form ?? {}}
            />
          </div>
          <aside className="grid gap-2 lg:sticky lg:top-[calc(var(--header-h)+32px)]">
            <ul role="list" className="grid gap-1 rounded-xl bg-canvas p-3 sm:p-4">
              {notes.map((n) => (
                <li key={n.title} className="grid grid-cols-[44px_1fr] gap-4 rounded-lg p-3 sm:p-4">
                  <span className="grid size-11 place-items-center rounded-[14px] bg-white text-cobalt shadow-sm [&_svg]:size-[22px]">{n.icon}</span>
                  <div>
                    <h2 className="text-lg leading-snug">{n.title}</h2>
                    <p className="mt-1.5 text-[0.95rem] text-muted">{n.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-5 px-1 py-2">
              {((c as { asideLinks?: { label: string; href: string }[] | null }).asideLinks ?? [
                { label: "Pricing", href: "/pricing" },
                { label: "Industries", href: "/industries" },
              ]).map((l) => (
                <Link key={l.href} href={l.href} className={textLink}>
                  {l.label} <ArrowRight aria-hidden />
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {!!c.faqs?.length && <JsonLd data={faqPage(faqItems(c.faqs))} />}

      <FAQ items={faqItems(c.faqs)} title={c.faqTitle ?? undefined} />
    </>
  );
}
