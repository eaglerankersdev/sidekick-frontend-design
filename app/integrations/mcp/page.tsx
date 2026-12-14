import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { PageHero, CTASection, FeatureStatusBadge, ctaProps } from "@/components/marketing/ui";
import { FAQ } from "@/components/marketing/SiteFAQ";
import { BrandLogo, type Brand } from "@/components/marketing/BrandLogo";
import { getPage } from "@/lib/cms";
import { content, faqItems, type Section } from "@/lib/cms-section";
import { pageMetadata } from "@/lib/seo";
import { faqPage, JsonLd, PageSchema } from "@/lib/jsonld";
import s from "./mcp.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPage("mcpGuide")).meta, "/integrations/mcp");
}

// The public half of P4-AI09: a guide only. The address, the connection list and Disconnect live in the CRM
// (Settings → AI connections); the steps below match that screen word for word.
const ADDRESS = "https://<your CRM address>/api/mcp";

/** Short labels for the on-page contents; the full headings are edited in the CMS. */
const toc = [
  { id: "before", label: "Before you start" },
  { id: "connect", label: "Connect your app" },
  { id: "choose", label: "What you choose" },
  { id: "limits", label: "What it can and can’t do" },
  { id: "lasts", label: "How long it lasts" },
  { id: "disconnect", label: "Disconnect" },
];

const apps: { name: string; brand: Brand; steps: { text: string; code?: string }[] }[] = [
  {
    name: "Claude",
    brand: "claude",
    steps: [
      { text: "In Claude, open Settings, then Connectors, and add a custom connector." },
      { text: "Name it SideKick and paste your address:", code: ADDRESS },
      { text: "Select Connect. Sign in on your SideKick page when asked, choose a business and workspaces, then select Connect." },
    ],
  },
  {
    name: "ChatGPT",
    brand: "chatgpt",
    steps: [
      { text: "In ChatGPT, open Settings, then Apps & Connectors. Under Advanced, turn on developer mode and create a connector." },
      { text: "Paste your address and choose OAuth sign-in:", code: ADDRESS },
      { text: "Sign in on your SideKick page when asked, choose a business and workspaces, then select Connect." },
    ],
  },
  {
    name: "Claude Code",
    brand: "claude",
    steps: [
      { text: "In your terminal, add SideKick as a server:", code: `claude mcp add --transport http sidekick ${ADDRESS}` },
      { text: "Start Claude Code, type /mcp, choose sidekick and select Authenticate." },
      { text: "Sign in on your SideKick page in the browser that opens, choose a business and workspaces, then select Connect." },
    ],
  },
  {
    name: "Cursor",
    brand: "cursor",
    steps: [
      { text: "In Cursor, open Settings, then MCP, and add a new MCP server." },
      { text: "Add this to your MCP settings:", code: `{ "mcpServers": { "sidekick": { "url": "${ADDRESS}" } } }` },
      { text: "Select Login next to SideKick. Sign in on your SideKick page, choose a business and workspaces, then select Connect." },
    ],
  },
];

/** Shows `/api/mcp` in the editor's text as inline code, as it was coded. */
function withCode(text: string) {
  const parts = text.split("/api/mcp");
  return parts.flatMap((p, i) => (i === 0 ? [p] : [<code key={i}>/api/mcp</code>, p]));
}

export default async function McpGuidePage() {
  const page = await getPage("mcpGuide");
  const c = content(page, "mcpGuide");
  const { hero, before, connect, choose, can, cannot, lasts, disconnect, cta } = c as unknown as Record<string, Section>;
  return (
    <>
      <PageSchema meta={page.meta} path="/integrations/mcp" name={page.title} />
      <PageHero
        breadcrumbs={[{ label: "Integrations", href: "/integrations" }, { label: "MCP connection guide" }]}
        eyebrow={hero.eyebrow ?? undefined}
        title={hero.title ?? ""}
        intro={hero.body ?? ""}
      />

      <section className="section section--white" style={{ paddingTop: 40 }}>
        <div className={`container ${s.layout}`}>
          <nav className={s.toc} aria-label="On this page">
            <p>On this page</p>
            <ol role="list">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`}>{t.label}</a>
                </li>
              ))}
            </ol>
            <FeatureStatusBadge feature="mcp" />
          </nav>

          <div className={s.body}>
            <section id="before" className={s.block} aria-labelledby="before-h">
              <h2 id="before-h">{before.title}</h2>
              <ul role="list" className={s.needs}>
                {before.items?.map((it) => (
                  <li key={it.title}>
                    <b>{it.title}</b>
                    <span>{withCode(it.body ?? "")}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section id="connect" className={s.block} aria-labelledby="connect-h">
              <h2 id="connect-h">{connect.title}</h2>
              <p className={s.lead}>{connect.body}</p>
              <div className={s.apps}>
                {apps.map((app) => (
                  <article key={app.name} className={s.app} id={`app-${app.name.toLowerCase().replace(/\s+/g, "-")}`}>
                    <header>
                      <BrandLogo brand={app.brand} compact />
                      <h3>{app.name}</h3>
                    </header>
                    <ol className={s.steps}>
                      {app.steps.map((step) => (
                        <li key={step.text}>
                          <span>{step.text}</span>
                          {step.code && <code className={s.code}>{step.code}</code>}
                        </li>
                      ))}
                    </ol>
                  </article>
                ))}
              </div>
            </section>

            <section id="choose" className={s.block} aria-labelledby="choose-h">
              <h2 id="choose-h">{choose.title}</h2>
              <p className={s.lead}>{choose.body}</p>
              <dl className={s.choices}>
                {choose.items?.map((it) => (
                  <div key={it.title}>
                    <dt>{it.title}</dt>
                    <dd>{it.body}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="limits" className={s.block} aria-labelledby="limits-h">
              <h2 id="limits-h">{can.title}</h2>
              <div className={s.limits}>
                <div>
                  <h3>It can</h3>
                  <ul role="list">
                    {can.items?.map((t) => (
                      <li key={t.title}>
                        <Check aria-hidden className={s.yes} />
                        {t.title}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>{cannot.title}</h3>
                  <ul role="list">
                    {cannot.items?.map((t) => (
                      <li key={t.title}>
                        <X aria-hidden className={s.no} />
                        {t.title}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className={s.note}>{can.note}</p>
            </section>

            <section id="lasts" className={s.block} aria-labelledby="lasts-h">
              <h2 id="lasts-h">{lasts.title}</h2>
              <p>{lasts.body}</p>
              <ul role="list" className={s.ends}>
                {lasts.items?.map((it) => <li key={it.title}>{it.title}</li>)}
              </ul>
            </section>

            <section id="disconnect" className={s.block} aria-labelledby="disconnect-h">
              <h2 id="disconnect-h">{disconnect.title}</h2>
              <p>{disconnect.body}</p>
              {disconnect.ctas?.[0] && (
                <Link href={disconnect.ctas[0].href} className="text-link">
                  {disconnect.ctas[0].label} <ArrowRight aria-hidden />
                </Link>
              )}
            </section>
          </div>
        </div>
      </section>

      {!!c.faqs?.length && <JsonLd data={faqPage(faqItems(c.faqs))} />}

      <FAQ items={faqItems(c.faqs)} title={c.faqTitle ?? undefined} />

      <CTASection {...ctaProps(cta)} />
    </>
  );
}
