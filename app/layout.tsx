import type { Metadata, Viewport } from "next";
import "@fontsource-variable/quicksand";
import "./globals.css";
import { Header, type HeaderText } from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { MotionProvider } from "@/lib/motion";
import { FocusModality } from "@/lib/focus-modality";
import { SideKickPet } from "@/components/marketing/SideKickPet";
import { Assistant } from "@/components/marketing/Assistant";
import { SiteEntrance } from "@/components/marketing/SiteEntrance";
import { PreviewBar } from "@/components/marketing/PreviewBar";
import { LivePreviewRefresh } from "@/components/marketing/LivePreviewRefresh";
import { getNavigation, getSettings } from "@/lib/cms";
import { Analytics } from "@/components/marketing/Analytics";
import { SITE_URL, isProductionSite } from "@/lib/seo";
import { draftMode } from "next/headers";
import type { NavLink } from "@/content/navigation";

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SideKick CRM | One Platform for Service Businesses",
    template: "%s",
  },
  description:
    "From the first quote request to the final paid invoice, keep your service business moving on your desktop and wherever the work takes you.",
  openGraph: {
    type: "website",
    siteName: "SideKick CRM",
    images: [{ url: "/brand/sidekick-crm-logo.png", width: 2048, height: 778, alt: "SideKick CRM" }],
  },
  icons: { icon: "/favicon.ico", apple: "/brand/apple-touch-icon.png" },
};

/** Verification codes and the owner's site-wide noindex switch come from SideKick CMS Site Settings. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const v = s.verification ?? {};
  const other: Record<string, string> = {};
  if (v.bing) other["msvalidate.01"] = v.bing;
  if (v.baidu) other["baidu-site-verification"] = v.baidu;
  return {
    ...baseMetadata,
    ...(v.google || v.yandex || Object.keys(other).length ? { verification: { google: v.google ?? undefined, yandex: v.yandex ?? undefined, other } } : {}),
    ...(s.siteNoindex ? { robots: { index: false, follow: false } } : {}),
  };
}

export const viewport: Viewport = {
  themeColor: "#002052",
  width: "device-width",
  initialScale: 1,
};

const links = (items?: { label?: string | null; href?: string | null; description?: string | null; icon?: string | null }[] | null): NavLink[] =>
  (items ?? []).filter((l) => l.label && l.href).map((l) => ({ label: l.label!, href: l.href!, description: l.description ?? undefined, icon: l.icon ?? undefined }));

/** Header words from the CMS; the previous coded wording fills any field left empty. */
function headerText(t?: Record<string, unknown> | null): HeaderText {
  const v = (k: string, fallback: string) => (typeof t?.[k] === "string" && (t[k] as string).trim() ? (t[k] as string) : fallback);
  const extra = ((t?.mobileLinks as { label?: string; href?: string }[] | undefined) ?? []).filter((l) => l.label && l.href) as { label: string; href: string }[];
  return {
    productLabel: v("productLabel", "Product"),
    industriesLabel: v("industriesLabel", "Industries"),
    solutionsLabel: v("solutionsLabel", "Solutions"),
    productHeading: v("productHeading", "A little less admin. A lot more business."),
    industriesHeading: v("industriesHeading", "Built around the work you do."),
    solutionsHeading: v("solutionsHeading", "Find your way to SideKick."),
    productFootTitle: v("productFootTitle", "Your CRM, connected on your terms."),
    productFootText: v("productFootText", "Explore AI assistance and planned MCP connections"),
    productFootHref: v("productFootHref", "/features/ai-mcp"),
    loginLabel: v("loginLabel", "Log in"),
    mobileLinks: extra.length ? extra : [{ label: "About SideKick", href: "/about" }, { label: "Contact", href: "/contact" }],
    mobileTagline: v("mobileTagline", "Built for the people who get things done."),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [nav, preview, settings] = await Promise.all([getNavigation(), draftMode(), getSettings()]);
  const headerNav = {
    product: links(nav.product),
    industries: links(nav.industries),
    solutions: links(nav.solutions),
    main: links(nav.main),
    cta: nav.headerCta?.[0] ?? { label: "Book a Demo", href: "/contact" },
    text: headerText(nav.headerText),
  };
  return (
    <html lang="en" style={{ ["--font-sans" as string]: "'Quicksand Variable'" }}>
      <body>
        <SiteEntrance />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {preview.isEnabled && <PreviewBar />}
        {preview.isEnabled && process.env.CMS_URL && <LivePreviewRefresh cmsUrl={process.env.CMS_URL} />}
        <Header nav={headerNav} />
        <main id="main">{children}</main>
        <Footer />
        <FocusModality />
        <MotionProvider />
        <SideKickPet />
        <Assistant />
        {isProductionSite() && settings.analytics?.enabled && <Analytics ga4={settings.analytics.ga4MeasurementId} gtm={settings.analytics.gtmContainerId} />}
      </body>
    </html>
  );
}
