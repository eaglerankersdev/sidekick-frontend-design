import type { Page } from "./cms-types";

/** Every template section has this shape (see sidekick-cms src/fields/section.ts). */
export type Section = {
  eyebrow?: string | null;
  title?: string | null;
  accent?: string | null;
  body?: string | null;
  body2?: string | null;
  note?: string | null;
  items?: { title: string; body?: string | null; detail?: string | null; href?: string | null }[] | null;
  ctas?: { label: string; href: string }[] | null;
};
export type Faq = { q: string; a: string };

/** Content of one core template, e.g. content(page, "home"). */
export const content = <K extends keyof Page>(page: Page, key: K) => page[key] as NonNullable<Page[K]>;

export const faqItems = (faqs?: { q: string; a: string }[] | null): Faq[] => (faqs ?? []).map(({ q, a }) => ({ q, a }));

/** First button of a section, with a safe fallback so a missing link never breaks layout. */
export const cta = (s: Section | undefined, i = 0) => s?.ctas?.[i];
