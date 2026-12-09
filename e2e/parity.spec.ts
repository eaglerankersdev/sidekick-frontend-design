import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";

/**
 * Content and visual parity for every public route. `PARITY=record` stores the current output as the baseline;
 * a normal run compares against it, so a CMS migration that changes copy, metadata or links fails here.
 * PARITY_VISUAL=1 also compares full-page screenshots against local, same-machine baselines.
 */
export const ROUTES = [
  "/", "/features", "/features/ai-mcp", "/features/website-builder", "/features/quotes-proposals", "/features/jobs-scheduling",
  "/features/mobile-app", "/industries", "/industries/pressure-washing", "/industries/concrete-sealing", "/industries/towing",
  "/industries/junk-removal", "/industries/painting", "/pricing", "/white-label", "/referrals", "/integrations", "/integrations/mcp",
  "/about", "/contact", "/privacy", "/terms", "/cookies",
];
const DIR = "e2e/parity-baseline";
const record = process.env.PARITY === "record";

for (const route of ROUTES) {
  test(`parity ${route}`, async ({ page }, info) => {
    await page.goto(route, { waitUntil: "networkidle" });
    const snapshot = await page.evaluate(() => {
      const meta = (sel: string, attr = "content") => document.querySelector(sel)?.getAttribute(attr) ?? null;
      const text = (el: Element | null) => (el as HTMLElement | null)?.innerText.replace(/\s+/g, " ").trim() ?? "";
      return {
        title: document.title,
        description: meta('meta[name="description"]'),
        robots: meta('meta[name="robots"]'),
        canonicalPath: meta('link[rel="canonical"]', "href")?.replace(/^https?:\/\/[^/]+/, "") ?? null,
        ogTitle: meta('meta[property="og:title"]'),
        h1: Array.from(document.querySelectorAll("h1")).map((h) => text(h)),
        headings: Array.from(document.querySelectorAll("main h2, main h3")).map((h) => text(h)),
        links: Array.from(document.querySelectorAll("main a[href]")).map((a) => a.getAttribute("href")),
        main: text(document.querySelector("main")),
        header: text(document.querySelector("header")),
        footer: text(document.querySelector("footer")),
      };
    });
    const file = `${DIR}/${info.project.name}${route === "/" ? "/home" : route}.json`;
    if (record) {
      mkdirSync(file.replace(/\/[^/]+$/, ""), { recursive: true });
      writeFileSync(file, JSON.stringify(snapshot, null, 2) + "\n");
    } else {
      expect(existsSync(file), `baseline missing for ${route}`).toBe(true);
      expect(snapshot).toEqual(JSON.parse(readFileSync(file, "utf8")));
    }
    // Pixel comparison needs same-OS baselines (fonts render differently per platform), so it is opt-in.
    if (!process.env.PARITY_VISUAL) return;
    await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}canvas{visibility:hidden!important}" });
    await expect(page).toHaveScreenshot(`${info.project.name}${route.replaceAll("/", "_") || "_"}.png`, {
      fullPage: true,
      maxDiffPixelRatio: 0.01,
      timeout: 20_000,
    });
  });
}
