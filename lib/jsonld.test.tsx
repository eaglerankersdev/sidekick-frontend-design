import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { articleType, crumbName, PageSchema } from "./jsonld";

const json = (html: string) => JSON.parse(html.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, ""));

describe("CMS SEO fields in structured data", () => {
  it("uses the breadcrumb title when set, the page name otherwise", () => {
    expect(crumbName({ breadcrumbTitle: "  Towing  " }, "Towing CRM for dispatchers")).toBe("Towing");
    expect(crumbName({ breadcrumbTitle: " " }, "Towing CRM")).toBe("Towing CRM");
    expect(crumbName(null, "Towing CRM")).toBe("Towing CRM");
  });

  it("adds nothing on Automatic, and the chosen page type otherwise", () => {
    expect(renderToStaticMarkup(<PageSchema meta={{ schemaType: "auto" }} path="/about" name="About" />)).toBe("");
    expect(renderToStaticMarkup(<PageSchema meta={null} path="/about" name="About" />)).toBe("");
    const about = json(renderToStaticMarkup(<PageSchema meta={{ schemaType: "AboutPage", description: "Who we are" }} path="/about" name="About" />));
    expect(about).toMatchObject({ "@type": "AboutPage", name: "About", description: "Who we are" });
    expect(about.url).toMatch(/\/about$/);
    const article = json(renderToStaticMarkup(<PageSchema meta={{ schemaType: "Article", title: "Pricing a driveway clean" }} path="/guides/driveway" name="Guide" />));
    expect(article).toMatchObject({ "@type": "Article", headline: "Pricing a driveway clean" });
  });

  it("blog posts stay BlogPosting unless Article or News article is picked", () => {
    expect(articleType({ schemaType: "NewsArticle" })).toBe("NewsArticle");
    expect(articleType({ schemaType: "AboutPage" })).toBe("BlogPosting");
    expect(articleType(undefined)).toBe("BlogPosting");
  });
});
