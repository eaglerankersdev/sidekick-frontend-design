import { expect, test } from "@playwright/test";

test("pricing shows live plans, add-ons and the comparison", async ({ page }) => {
  await page.goto("/pricing");
  for (const [name, price] of [["Basic", "$49.99"], ["Growth", "$99.99"], ["Enterprise", "$149.99"]]) {
    const card = page.getByRole("article", { name });
    await expect(card.getByText(price, { exact: true })).toBeVisible();
    await expect(card.getByRole("link", { name: "Get started" })).toHaveAttribute("href", `/checkout?plan=${name.toLowerCase()}`);
    await expect(card.getByRole("link", { name: "Talk to sales" })).toHaveAttribute("href", `/contact?plan=${name.toLowerCase()}`);
  }
  await expect(page.getByText("$10 for 1,000 credits")).toBeVisible();
  await expect(page.getByRole("table")).toContainText("One per service");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("contact preselects only known plans", async ({ page }) => {
  await page.goto("/contact?plan=enterprise");
  await expect(page.getByRole("radio", { name: "Enterprise" })).toBeChecked();
  await page.goto("/contact?plan=platinum");
  await expect(page.getByRole("radio", { name: "Not sure" })).toBeChecked();
});

async function fill(page: import("@playwright/test").Page, email: string) {
  await page.getByLabel("Your name").fill("Sam Rivera");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Business name").fill("Brightside Washing");
  await page.getByLabel("Your industry").selectOption({ label: "Pressure Washing" });
  await page.waitForTimeout(2600); // the server rejects submits faster than a person could type
}

test("contact sends the inquiry to the SideKick API", async ({ page, request }) => {
  await page.goto("/contact?plan=growth");
  await fill(page, `e2e-${test.info().project.name}-${Date.now()}@example.com`);
  await page.getByRole("button", { name: "Book a Demo" }).click();
  await expect(page.getByRole("status")).toContainText("Thanks, we have your request.");
  const received = await (await request.get("http://127.0.0.1:4999/__received")).json();
  const last = received.at(-1);
  expect(last.data).toMatchObject({ planKey: "growth", source: "public-website", industry: "pressure-washing" });
  expect(last.headers["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/);
});

test("contact shows friendly API errors and keeps the typed values", async ({ page }) => {
  await page.goto("/contact");
  await fill(page, "limit@example.com");
  await page.getByRole("button", { name: "Book a Demo" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "wait a few minutes" })).toBeVisible();
  await expect(page.getByLabel("Business name")).toHaveValue("Brightside Washing");
  await page.getByLabel("Work email").fill("bad@example.com");
  await page.getByRole("button", { name: "Book a Demo" }).click();
  await expect(page.getByText("Please enter a valid work email.")).toBeVisible();
  await expect(page.getByLabel("Work email")).toHaveAttribute("aria-invalid", "true");
});

test("CRM screenshots load on the home and feature pages", async ({ page }) => {
  for (const route of ["/", "/features", "/features/quotes-proposals", "/features/website-builder", "/features/jobs-scheduling", "/features/ai-mcp"]) {
    await page.goto(route);
    const screenshots = page.locator('img[src*="images%2Fcrm"], img[src*="/images/crm"]');
    await expect(screenshots.first()).toBeAttached();
    for (const image of await screenshots.all()) {
      if (!await image.isVisible()) continue;
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect(image).toHaveAttribute("alt", /\S/);
    }
  }
});

test("referrals page is customer-only, routes to a real inquiry and opens its FAQ", async ({ page }) => {
  await page.goto("/referrals");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Refer businesses.");
  await expect(page.getByText("Available exclusively to service-provider businesses that are existing SideKick CRM customers.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Ask about referrals" }).first()).toHaveAttribute("href", "/contact?topic=referral");
  const faq = page.getByText("Who can participate?");
  await faq.click();
  await expect(page.getByText("not open to the general public or independent affiliates")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.goto("/contact?topic=referral");
  await expect(page.getByLabel("What would you like to manage better?")).toHaveValue(/referring another service business/);
});

test("the mascot opens the SideKick assistant with suggested prompts", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ask SideKick AI" }).click();
  const dialog = page.getByRole("dialog", { name: "Ask SideKick" });
  await expect(dialog.getByText("Hi, I'm SideKick.")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "What does SideKick CRM do?" })).toBeVisible();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("missing pages return real 404s, and the blog stays hidden until it has published articles", async ({ request }) => {
  for (const path of ["/no-such-page", "/solutions/not-published", "/industries/not-an-industry", "/features/nope", "/integrations/stripe", "/blog", "/blog/rss.xml", "/case-studies"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("the revalidation endpoint refuses unsigned requests", async ({ request }) => {
  const res = await request.post("/api/revalidate", { data: { tags: ["nav"], ts: Math.floor(Date.now() / 1000) } });
  expect(res.status()).toBe(401);
});

test("non-production builds are hidden from search engines; the sitemap lists published pages", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \/\s*$/m);
  expect((await request.get("/industries/towing")).headers()["x-robots-tag"]).toContain("noindex");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/industries/towing</loc>");
  expect(sitemap).toContain("<lastmod>");
  expect(sitemap).not.toContain("/checkout");
});

test("structured data describes only what the page shows", async ({ page }) => {
  const blocks = async (path: string) => {
    await page.goto(path);
    const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
    return raw.flatMap((b) => [JSON.parse(b)].flat()) as { "@type": string; mainEntity?: { name: string }[] }[];
  };
  expect((await blocks("/")).map((d) => d["@type"])).toEqual(expect.arrayContaining(["Organization", "SoftwareApplication"]));
  expect((await blocks("/industries/towing")).map((d) => d["@type"])).toContain("BreadcrumbList");
  // Every FAQ question in the data is a question the visitor can read on the page.
  const faq = (await blocks("/pricing")).find((d) => d["@type"] === "FAQPage");
  expect(faq?.mainEntity?.length).toBeGreaterThan(0);
  const text = await page.locator("main").innerText();
  for (const q of faq!.mainEntity!) expect(text).toContain(q.name);
});
