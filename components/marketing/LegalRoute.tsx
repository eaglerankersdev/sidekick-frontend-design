import type { Metadata } from "next";
import { getLegalPage } from "@/lib/cms";
import { RichText } from "@/lib/richtext";
import { pageMetadata } from "@/lib/seo";
import { LegalPage, type LegalSection } from "./LegalPage";

/**
 * A legal page: the approved text once the legal workflow has published it in SideKick CMS (owner-only),
 * otherwise the coded structural placeholder, which stays out of search results.
 */
type Fallback = { title: string; purpose: string; description: string; sections: LegalSection[] };

export async function legalMetadata(path: string, fallback: Fallback): Promise<Metadata> {
  const doc = await getLegalPage(path);
  if (doc?.legal?.approvalReference) return pageMetadata(doc.meta, path);
  return { title: `${fallback.title} | SideKick CRM`, description: fallback.description, alternates: { canonical: path }, robots: { index: false, follow: true } };
}

export async function LegalRoute({ path, fallback }: { path: string; fallback: Fallback }) {
  const doc = await getLegalPage(path);
  const legal = doc?.legal;
  if (!doc || !legal?.approvalReference) return <LegalPage title={fallback.title} purpose={fallback.purpose} sections={fallback.sections} />;
  return (
    <LegalPage
      approved
      title={doc.title}
      purpose={legal.purpose}
      version={legal.version ?? undefined}
      lastUpdated={legal.effectiveDate ? new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(legal.effectiveDate)) : undefined}
      sections={(legal.sections ?? []).map((s) => ({
        id: s.anchor,
        heading: s.heading,
        outline: (s.outline ?? []).map((o) => o.text),
        body: s.body ? <RichText data={s.body as never} /> : undefined,
      }))}
    />
  );
}
