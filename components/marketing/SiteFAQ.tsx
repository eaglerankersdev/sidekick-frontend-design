import { getShared } from "@/lib/cms";
import { FAQ as FAQBlock } from "./ui";

/** The FAQ block with its small label from Shared sections → Small labels (server only). */
export async function FAQ(props: { items: { q: string; a: string }[]; title?: string }) {
  const eyebrow = (await getShared().catch(() => null))?.labels?.faqEyebrow;
  return <FAQBlock {...props} eyebrow={eyebrow === undefined ? "FAQ" : eyebrow} />;
}
