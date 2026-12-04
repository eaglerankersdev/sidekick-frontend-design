import { CrmScreen } from "@/components/marketing/CrmScreen";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero, FAQ, CTASection } from "@/components/marketing/ui";
import { Browser } from "@/components/mocks/Mocks";
import s from "./features.module.css";

export const metadata: Metadata = {
  title: "SideKick CRM Features | Leads, Quotes, Jobs & More",
  description:
    "Running a service business takes more than a contact list. Keep your requests, team, work and payments in one connected workflow.",
  alternates: { canonical: "/features" },
};

/* The five modules in the order work moves through them. */
const flow = [
  { title: "Leads", body: "Every inquiry becomes a record your team can assign, track and act on." },
  { title: "Quotes", body: "Build the quote with your price rules and send it when you decide." },
  { title: "Jobs", body: "Turn an accepted quote into a job with service-specific stages." },
  { title: "Scheduling", body: "Put the right crew, truck and equipment on the right day." },
  { title: "Invoices", body: "Create invoices in the CRM and collect through your Stripe account." },
];

/* The two modules that sit across every step. */
const across = [
  { title: "Employees & roles", body: "Custom roles with assigned, team or all access." },
  { title: "Reporting", body: "Authorized reporting across leads, jobs and payments." },
];

const more = [
  { title: "AI & MCP", body: "Suggestions you review, accept or ignore.", href: "/features/ai-mcp" },
  { title: "Proposal editor", body: "Branded, editable proposals with signing links.", href: "/features/quotes-proposals" },
  { title: "Website builder", body: "A guided site with a connected quote form.", href: "/features/website-builder" },
  { title: "Mobile app", body: "Same records, in the field.", href: "/features/mobile-app" },
  { title: "Integrations", body: "Your Stripe, your email sender and approved lead sources.", href: "/integrations" },
];

const faqs = [
  {
    q: "Do my customers need an account?",
    a: "No. People who request service become lead records. They receive private, document-specific links for quotes, signatures and invoices, with nothing to sign up for.",
  },
  {
    q: "Is the mobile app a separate system?",
    a: "No. The web app and the mobile app share one backend, so a status change in the field shows up in the office immediately.",
  },
  {
    q: "What limits a service workspace?",
    a: "Your plan. Basic includes one service workspace, the middle plan up to two and the highest plan up to three. Staff and resources are shared across workspaces.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        eyebrow="All features"
        title="Everything connected."
        accent="Nothing scattered."
        intro="Running a service business takes more than a contact list. Keep your requests, team, work and payments in one connected workflow."
        actions={
          <>
            <Link href="/contact" className="btn btn--primary">
              See SideKick in Action <ArrowRight aria-hidden />
            </Link>
            <Link href="/industries" className="btn btn--ghost">
              Explore Industries
            </Link>
          </>
        }
      >
        <Browser>
          <CrmScreen screen="dashboard" preload />
        </Browser>
      </PageHero>

      {/* 1. Core modules */}
      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Core modules</span>
            <h2>Seven modules. One record of the work.</h2>
            <p>Each module does one job well and hands the next one what it needs.</p>
          </div>
          <ol role="list" className={s.flow} data-reveal-stagger>
            {flow.map((m) => (
              <li key={m.title}>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </li>
            ))}
          </ol>
          <div className={s.across} data-reveal>
            {across.map((m) => (
              <div key={m.title}>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Lead intake */}
      <section className="section">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">Lead intake</span>
            <h2>Every request lands in one place.</h2>
            <p className="lead">Website forms, manual entry and connected sources all create the same kind of lead record.</p>
            <ul role="list" className="check-list">
              <li>
                <Check aria-hidden />
                <span>
                  Website quote form <span className="muted">Branded, per service workspace.</span>
                </span>
              </li>
              <li>
                <Check aria-hidden />
                <span>
                  Manual entry <span className="muted">Phone calls and walk-ins, typed in by your team.</span>
                </span>
              </li>
              <li>
                <Check aria-hidden />
                <span>
                  Connected sources <span className="muted">Approved integrations, labelled by availability.</span>
                </span>
              </li>
              <li>
                <Check aria-hidden />
                <span>
                  Separate inquiries stay separate <span className="muted">Even when they come from the same person.</span>
                </span>
              </li>
            </ul>
          </div>
          <div data-reveal="scale">
            <CrmScreen screen="leads" />
          </div>
        </div>
      </section>

      {/* 3. Service workspaces */}
      <section className="section section--ice">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">Service workspaces</span>
            <h2>One business. Up to three services.</h2>
            <p>
              A workspace is one service-specific configuration with its own leads, quotes and jobs. Your staff, trucks and equipment are
              shared business resources.
            </p>
          </div>
          <div className={s.workspaces} data-reveal-stagger>
            {(
              [
                ["Basic", 1],
                ["Middle plan", 2],
                ["Highest plan", 3],
              ] as const
            ).map(([name, n]) => (
              <div key={name} className={s.wsCard}>
                <p className={s.wsPlan}>{name}</p>
                <h3>
                  {n} workspace{n > 1 ? "s" : ""}
                </h3>
                <div className={s.wsSlots} role="img" aria-label={`${n} of 3 workspaces`}>
                  {[1, 2, 3].map((i) => (
                    <span key={i} data-on={i <= n || undefined} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className={s.shared} data-reveal>
            Shared across every workspace: employees, roles, trucks, equipment and reporting.
          </p>
        </div>
      </section>

      {/* 4. Quoting and invoicing */}
      <section className={`section ${s.billing}`}>
        <div className="container">
          <div className={s.billingHead}>
            <div data-reveal>
              <span className="eyebrow">Quoting and invoicing</span>
              <h2>You control the quote. The CRM creates the invoice.</h2>
            </div>
            <div data-reveal>
              <p className="lead">A submitted form never sends a price on its own. You build the quote and decide when to send it.</p>
            </div>
          </div>

          <div className={s.billingGrid}>
            <figure className={s.quoteCard} data-reveal="scale">
              <CrmScreen screen="quote" className={s.shot} sizes="(max-width: 960px) 92vw, 760px" />
              <figcaption className={s.notch}>Quote editor</figcaption>
            </figure>

            <article className={s.invoiceCol} data-reveal>
              <div className={s.invoiceCard}>
                <CrmScreen screen="invoice" className={s.shot} sizes="(max-width: 960px) 92vw, 460px" />
              </div>
              <h3>Invoice from the accepted quote</h3>
              <p>
                When the work is done, create the invoice in the CRM. Payment runs through your own Stripe account.
              </p>
              <Link href="/features/quotes-proposals" className={s.detailLink}>
                See quotes and proposals <ArrowRight aria-hidden />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 5. Team control */}
      <section className="section section--navy">
        <div className="container split">
          <div data-reveal>
            <span className="eyebrow">Team control</span>
            <h2>Custom roles, clear access.</h2>
            <p className="lead">Decide who sees assigned records, their team's records or everything, and who can run reports.</p>
            <ul role="list" className="check-list">
              <li>
                <Check aria-hidden />
                <span>Custom roles per business</span>
              </li>
              <li>
                <Check aria-hidden />
                <span>Assigned / team / all access levels</span>
              </li>
              <li>
                <Check aria-hidden />
                <span>Authorized reporting</span>
              </li>
            </ul>
          </div>
          <div className={s.roles} data-reveal="scale">
            <CrmScreen screen="permissions" />
          </div>
        </div>
      </section>

      {/* 6. More capabilities */}
      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">More capabilities</span>
            <h2>Growing with the platform.</h2>
          </div>
          <ul role="list" className={s.more} data-reveal-stagger>
            {more.map((m) => (
              <li key={m.title}>
                <Link href={m.href} className={s.moreRow}>
                  <h3>{m.title}</h3>
                  <p>{m.body}</p>
                  <ArrowRight aria-hidden className={s.moreArrow} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. FAQ */}
      <FAQ items={faqs} />

      {/* 8. CTA */}
      <CTASection
        title="See how the pieces connect."
        body="A guided walkthrough of the workflow, from request to payment."
        primary={{ label: "Book a Demo", href: "/contact" }}
        secondary={{ label: "Explore Industries", href: "/industries" }}
      />
    </>
  );
}
