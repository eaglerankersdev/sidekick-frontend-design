import type { Metadata } from "next";
import { LegalRoute, legalMetadata } from "@/components/marketing/LegalRoute";

/** Structural outline shown until the legal workflow publishes approved text in SideKick CMS. */
const fallback = {
  title: "Terms of Service",
  purpose: "Public terms governing SideKick website and product use, subject to the final company contracting model. Reseller and provider contracts are not identical.",
  description: "Public terms governing SideKick website and product use.",
  sections: [
        { id: "acceptance", heading: "Legal entity, acceptance and eligibility", outline: ["Contracting entity", "Acceptance of terms", "Eligibility"] },
        { id: "scope", heading: "Service scope, accounts and permitted use", outline: ["Service scope", "Accounts", "Permitted and prohibited use"] },
        { id: "billing", heading: "Subscription, billing and reseller terms", outline: ["Subscription and billing references", "Applicable reseller-specific terms"] },
        { id: "data", heading: "Data rights, confidentiality and intellectual property", outline: ["Data rights", "Confidentiality", "Intellectual property"] },
        { id: "availability", heading: "Availability, third-party services and limitations", outline: ["Availability", "Third-party services", "Limitations of liability"] },
        { id: "termination", heading: "Termination, disputes, jurisdiction and updates", outline: ["Termination", "Disputes and jurisdiction", "Contact", "Updates to these terms"] },
      ],
};

export async function generateMetadata(): Promise<Metadata> {
  return legalMetadata("/terms", fallback);
}

export default function Page() {
  return <LegalRoute path="/terms" fallback={fallback} />;
}
