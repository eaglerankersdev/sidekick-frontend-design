// Captures published CMS content for the e2e mock (e2e/mock-cms.mjs). Usage: CMS_URL=http://localhost:4400 node scripts/capture-cms-fixture.mjs
import { writeFileSync } from "node:fs";

const base = process.env.CMS_URL ?? "http://localhost:4400";
const get = async (path) => (await fetch(`${base}/api/${path}`)).json();
const collections = ["pages", "industries", "features", "integrations", "landing-pages", "testimonials", "posts", "categories", "authors", "tags", "case-studies", "redirects"];
const fixture = { collections: {}, globals: {} };
for (const c of collections) fixture.collections[c] = (await get(`${c}?limit=500&depth=1`)).docs;
for (const g of ["navigation", "shared-sections", "site-settings"]) fixture.globals[g] = await get(`globals/${g}?depth=0`);
writeFileSync(new URL("../e2e/cms-fixture.json", import.meta.url), JSON.stringify(fixture, null, 1) + "\n");
console.log(Object.entries(fixture.collections).map(([k, v]) => `${k}: ${v.length}`).join(", "));
