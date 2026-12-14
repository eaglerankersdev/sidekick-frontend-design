import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, Check, Minus } from "lucide-react";
import { AccountDeletionFlow } from "@/components/marketing/AccountDeletionFlow";
import { Breadcrumbs } from "@/components/marketing/ui";
import { btnGhost, btnPrimary, section, textLink, wrap } from "@/components/marketing/tw";
import { faqPage, JsonLd } from "@/lib/jsonld";
import { DELETION_CONFIRMATION } from "@/lib/account-deletion";

// P5-08: how to delete a SideKick account, in the app or here without signing in (app store account-deletion URL).
// Every statement mirrors what the API and the deletion worker actually do; no timelines or retention periods are promised
// while those stay open (context §J).

export const metadata: Metadata = {
  title: "Delete your SideKick account | SideKick CRM",
  description:
    "How to delete your SideKick CRM account in the app, or request deletion here without signing in. What is deleted, what businesses keep, and what to check first.",
  alternates: { canonical: "/delete-account" },
};

const deleted = [
  ["Your sign-in", "Your password, Google or Apple sign-in, and app connections."],
  ["Every session", "You're signed out on the web and on every phone."],
  ["Your devices", "Registered phones and push notifications."],
  ["Your profile", "Your name, email, phone number and photo. You're shown as “Deleted user” from then on."],
  ["Your memberships", "You leave every business you belong to, as if an owner had removed you."],
] as const;

const kept = [
  ["Business records", "Customers, leads, quotes, jobs, invoices and payments belong to the business, not to your account."],
  ["Work history", "Notes, changes and activity you made stay on the record, credited to “Deleted user”."],
  ["The business itself", "Deleting your account doesn't close a business or cancel its plan. Its other owners keep it running."],
] as const;

const faqs = [
  {
    q: "I'm a customer of a business that uses SideKick. How do I remove my details?",
    a: "Customers don't have SideKick accounts. Your name, address, quotes and invoices are kept by the business that served you, so ask that business directly. They can edit or remove your details in their CRM.",
  },
  {
    q: "I sign in to a CRM that carries another company's name.",
    a: "Your account belongs to that company's own sign-in, separate from SideKick's. Sign in there and use Account › Privacy & my data › Delete my account, or ask the company that invited you. The form on this page covers SideKick-branded accounts.",
  },
  {
    q: "I didn't get a code.",
    a: "Codes only go to addresses that have a SideKick account, and they work for 10 minutes. Check spam and promotions, make sure you used the same email you sign in with, and wait 30 seconds before asking for a new one.",
  },
  {
    q: "Can I undo a deletion?",
    a: "No. Once your account is deleted it can't be restored. To use SideKick again you'd need a new account or a new invitation from a business.",
  },
  {
    q: "Can I get a copy of my data first?",
    a: "Yes. While you can still sign in, open Account › Privacy & my data and choose Download my data. A business's customer records are exported by its owners from Import & export.",
  },
];

export default function DeleteAccountPage() {
  return (
    <>
      <JsonLd data={faqPage(faqs)} />
      <section className={`${section} bg-white pt-[clamp(20px,4vw,40px)]! pb-[clamp(40px,6vw,72px)]!`}>
        <div className={wrap}>
          <Breadcrumbs items={[{ label: "Delete your account" }]} />
          <div className="mt-[clamp(24px,4vw,48px)] grid items-start gap-[clamp(36px,5vw,64px)] lg:grid-cols-[minmax(0,1fr)_440px]">
            <div className="grid max-w-[760px] gap-5" data-reveal>
              <h1 className="text-h1 text-balance text-navy max-sm:text-[clamp(2.1rem,9vw,2.6rem)] max-sm:leading-[1.08]">Delete your SideKick account</h1>
              <p className="max-w-[60ch] text-lead leading-[1.55] text-navy">
                You can delete your account yourself in SideKick CRM, or request it on this page if you can&apos;t sign in. Either way it&apos;s the same
                request, confirmed by you, and it can&apos;t be undone.
              </p>
              <a href="#in-the-app" className={`${textLink} min-h-11 self-start`}>
                Rather do it in the app? See how <ArrowDown aria-hidden />
              </a>
            </div>
            <aside aria-label="Request account deletion" data-reveal>
              <AccountDeletionFlow />
            </aside>
          </div>
        </div>
      </section>

      <section className={`${section} bg-canvas pt-[clamp(48px,7vw,96px)]!`}>
        <div className={wrap}>
          <div className="grid min-w-0 gap-[clamp(56px,8vw,104px)]">
            <article id="in-the-app" className="scroll-mt-[calc(var(--header-h)+24px)]" data-reveal>
              <h2 className="text-h2 text-balance text-navy">Delete it in the app</h2>
              <p className="mt-4 max-w-[60ch] text-navy">The quickest way, if you can still sign in to SideKick CRM on the web:</p>
              <ol className="mt-7 grid list-none gap-3 p-0 [counter-reset:step]">
                {[
                  <>Sign in to SideKick CRM</>,
                  <>
                    Open <strong>Account</strong> from the menu
                  </>,
                  <>
                    Under <strong>Privacy &amp; my data</strong>, choose <strong>Delete my account</strong>
                  </>,
                  <>
                    Enter your password, type <strong className="whitespace-nowrap">{DELETION_CONFIRMATION}</strong> and confirm
                  </>,
                ].map((body, i) => (
                  <li
                    key={i}
                    className="grid grid-cols-[44px_1fr] items-center gap-4 rounded-lg bg-white p-4 text-[1.05rem] text-navy [counter-increment:step] before:grid before:size-11 before:place-items-center before:rounded-full before:bg-ice before:font-extrabold before:text-cobalt before:content-[counter(step)]"
                  >
                    <span>{body}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 max-w-[60ch] text-[0.95rem] text-muted">
                On a phone, open SideKick CRM in your browser and follow the same steps, or use the form on this page.
              </p>
            </article>

            <article id="your-data" className="scroll-mt-[calc(var(--header-h)+24px)]" data-reveal>
              <h2 className="text-h2 text-balance text-navy">What happens to your data</h2>
              <p className="mt-4 max-w-[60ch] text-navy">
                Your personal account is deleted. The records you worked on belong to the businesses you worked for, so they stay with them.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-navy p-[clamp(22px,3vw,32px)] text-white">
                  <h3 className="text-h3 text-white">Deleted</h3>
                  <ProfileAfter />
                  <ul role="list" className="mt-6 grid gap-4">
                    {deleted.map(([title, body]) => (
                      <li key={title} className="grid grid-cols-[22px_1fr] gap-3">
                        <Check aria-hidden className="mt-1 size-[18px] text-light-blue" />
                        <span>
                          <strong className="block">{title}</strong>
                          <span className="text-navy-soft">{body}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-white p-[clamp(20px,3vw,32px)]">
                  <h3 className="text-h3 text-navy">Kept by the business</h3>
                  <JobKept />
                  <ul role="list" className="mt-6 grid gap-4">
                    {kept.map(([title, body]) => (
                      <li key={title} className="grid grid-cols-[22px_1fr] gap-3">
                        <Minus aria-hidden className="mt-1 size-[18px] text-cobalt" />
                        <span>
                          <strong className="block text-navy">{title}</strong>
                          <span className="text-muted">{body}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>

            <article data-reveal>
              <h2 className="text-h2 text-balance text-navy">Before you start</h2>
              <dl className="mt-7 grid gap-x-10 gap-y-7 sm:grid-cols-2">
                <div>
                  <dt className="text-[1.1rem] font-bold text-navy">Are you the only owner?</dt>
                  <dd className="mt-2 text-navy">
                    A business can&apos;t be left without an owner. Make someone else an owner in <strong>Team</strong>, or close the business, before you
                    delete your account.
                  </dd>
                </div>
                <div>
                  <dt className="text-[1.1rem] font-bold text-navy">Want your data?</dt>
                  <dd className="mt-2 text-navy">
                    Download it first from <strong>Account › Privacy &amp; my data</strong>. After deletion there&apos;s nothing left to send.
                  </dd>
                </div>
                <div>
                  <dt className="text-[1.1rem] font-bold text-navy">Booked on upcoming jobs?</dt>
                  <dd className="mt-2 text-navy">
                    If you&apos;re still scheduled on a job, the business may need to reassign it before your account can be fully removed.
                  </dd>
                </div>
                <div>
                  <dt className="text-[1.1rem] font-bold text-navy">You&apos;ll hear from us</dt>
                  <dd className="mt-2 text-navy">We email you when your request is confirmed, so you know it went through.</dd>
                </div>
              </dl>
            </article>

            <article data-reveal>
              <h2 className="text-h2 text-balance text-navy">Questions</h2>
              <div className="mt-6 grid gap-3">
                {faqs.map((f) => (
                  <details key={f.q} className="group rounded-lg bg-white open:pb-1">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1.05rem] font-bold text-navy [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <ArrowDown
                        aria-hidden
                        className="size-[18px] shrink-0 text-cobalt transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                      />
                    </summary>
                    <p className="px-5 pb-4 text-navy">{f.a}</p>
                  </details>
                ))}
              </div>
              <p className="mt-8 text-navy">
                Still stuck?{" "}
                <Link href="/contact" className={textLink}>
                  Contact us <ArrowRight aria-hidden />
                </Link>{" "}
                · Read our{" "}
                <Link href="/privacy" className="font-bold text-cobalt underline-offset-4 hover:underline">
                  privacy policy
                </Link>
                .
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

/** The moment: what a deleted profile looks like afterwards (a real CRM fragment, sample person). */
function ProfileAfter() {
  const rows = [
    ["Name", "Deleted user"],
    ["Email", "Removed"],
    ["Phone", "Removed"],
    ["Password", "Removed"],
    ["Signed-in devices", "0"],
  ];
  return (
    <figure data-ui className="mt-5 rounded-lg bg-white/[0.07] p-4 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid size-10 place-items-center rounded-full bg-white/10 font-bold text-navy-soft">
          –
        </span>
        <div className="min-w-0">
          <p className="font-bold text-white">Deleted user</p>
          <p className="text-[0.85rem] text-navy-soft">Your profile, after deletion</p>
        </div>
      </div>
      <dl className="mt-4 grid gap-2 text-[0.9rem]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4">
            <dt className="text-navy-soft">{k}</dt>
            <dd className="font-semibold text-white tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

/** The other half: a job record the business keeps, with the person's work credited to "Deleted user". */
function JobKept() {
  const lines = [
    ["Quote Q-1031", "Accepted", "$420.00"],
    ["Invoice INV-1042", "Paid", "$420.00"],
  ];
  return (
    <figure data-ui className="mt-5 rounded-lg bg-canvas p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-bold text-navy">Driveway clean</p>
          <p className="text-[0.85rem] text-muted">14 Elm Road · Thu 9:00</p>
        </div>
        <span className="rounded-full bg-ok-bg px-2.5 py-1 text-[0.8rem] font-bold text-ok">Complete</span>
      </div>
      <dl className="mt-4 grid gap-2 text-[0.9rem]">
        {lines.map(([k, status, amount]) => (
          <div key={k} className="grid grid-cols-[1fr_auto_auto] items-baseline gap-4">
            <dt className="text-navy">{k}</dt>
            <dd className="text-muted">{status}</dd>
            <dd className="font-semibold text-navy tabular-nums">{amount}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex items-center gap-2 text-[0.85rem] text-muted">
        <span aria-hidden className="grid size-6 place-items-center rounded-full bg-white text-[0.75rem] font-bold text-muted">
          –
        </span>
        <span>
          <strong className="text-navy">Deleted user</strong> marked the job complete
        </span>
      </p>
    </figure>
  );
}
