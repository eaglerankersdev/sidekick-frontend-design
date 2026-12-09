import type { Metadata } from "next";
import { LegalRoute, legalMetadata } from "@/components/marketing/LegalRoute";

/** Structural outline shown until the legal workflow publishes approved text in SideKick CMS. */
const fallback = {
  title: "Cookie Policy",
  purpose: "Explains any cookies or comparable technologies used on the public website and the visitor's available choices. Must match the actual implementation; no tracking is described unless it is configured.",
  description: "Cookies and comparable technologies used on the SideKick public website and the choices available to visitors.",
  sections: [
        { id: "necessary", heading: "Necessary session and security cookies", outline: ["Purpose of each necessary cookie"] },
        { id: "analytics", heading: "Analytics or advertising technologies", outline: ["Only if actually installed"] },
        { id: "details", heading: "Duration, provider and purpose", outline: ["Per category: duration, provider, purpose"] },
        { id: "consent", heading: "Consent and preference controls", outline: ["Where legally required"] },
        { id: "browser", heading: "Browser settings, updates and contact", outline: ["Managing cookies in your browser", "Updates to this policy", "Contact"] },
      ],
};

export async function generateMetadata(): Promise<Metadata> {
  return legalMetadata("/cookies", fallback);
}

export default function Page() {
  return <LegalRoute path="/cookies" fallback={fallback} />;
}
