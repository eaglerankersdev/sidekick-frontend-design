import type { Industry, Media } from "./cms-types";

/** Industries that shipped with coded artwork in public/images/industries. */
const CODED_ART = new Set(["pressure-washing", "concrete-sealing", "towing", "junk-removal", "painting"]);

export const mediaUrl = (m: number | Media | null | undefined, size?: keyof NonNullable<Media["sizes"]>) =>
  m && typeof m === "object" ? (size && m.sizes?.[size]?.url) || m.url || undefined : undefined;

export const industryCardImage = (ind: Industry) =>
  mediaUrl(ind.cardImage, "card") ?? (CODED_ART.has(ind.slug) ? `/images/industries/${ind.slug}.svg` : "/images/industries/other-services.svg");

/** Slug of the "Other services" industry page; when it exists it replaces the coded "other services" card and tab. */
export const OTHER_SERVICES = "other-services";
