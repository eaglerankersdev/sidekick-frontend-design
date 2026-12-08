import type { Metadata, Viewport } from "next";
import "@fontsource-variable/quicksand";
import "./globals.css";
import { Header } from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { MotionProvider } from "@/lib/motion";
import { FocusModality } from "@/lib/focus-modality";
import { SideKickPet } from "@/components/marketing/SideKickPet";
import { Assistant } from "@/components/marketing/Assistant";
import { SiteEntrance } from "@/components/marketing/SiteEntrance";
import { PreviewBar } from "@/components/marketing/PreviewBar";
import { LivePreviewRefresh } from "@/components/marketing/LivePreviewRefresh";
import { getNavigation } from "@/lib/cms";
import { SITE_URL } from "@/lib/seo";
import { draftMode } from "next/headers";
import type { NavLink } from "@/content/navigation";

export const metadata: Metadata = {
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

export const viewport: Viewport = {
  themeColor: "#002052",
  width: "device-width",
  initialScale: 1,
};

const links = (items?: { label?: string | null; href?: string | null; description?: string | null; icon?: string | null }[] | null): NavLink[] =>
  (items ?? []).filter((l) => l.label && l.href).map((l) => ({ label: l.label!, href: l.href!, description: l.description ?? undefined, icon: l.icon ?? undefined }));

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [nav, preview] = await Promise.all([getNavigation(), draftMode()]);
  const headerNav = {
    product: links(nav.product),
    industries: links(nav.industries),
    solutions: links(nav.solutions),
    main: links(nav.main),
    cta: nav.headerCta?.[0] ?? { label: "Book a Demo", href: "/contact" },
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
      </body>
    </html>
  );
}
