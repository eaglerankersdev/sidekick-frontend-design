import { describe, expect, it } from "vitest";
import { loaderScript } from "./Analytics";

/** Runs the loader against a fake window/document and returns the script URLs it would add. */
function run(code: string, gpc?: boolean) {
  const added: string[] = [];
  const w = { navigator: { globalPrivacyControl: gpc }, dataLayer: undefined as unknown[] | undefined } as Record<string, unknown>;
  const d = { createElement: () => ({}) as { src?: string }, head: { appendChild: (s: { src: string }) => added.push(s.src) } };
  new Function("window", "document", code)(w, d);
  return { added, dataLayer: w.dataLayer as unknown[] | undefined };
}

describe("loaderScript", () => {
  it("loads GA4 and GTM when the browser sends no privacy signal", () => {
    const r = run(loaderScript("G-ABC1234", "GTM-ABC123")!);
    expect(r.added).toEqual(["https://www.googletagmanager.com/gtag/js?id=G-ABC1234", "https://www.googletagmanager.com/gtm.js?id=GTM-ABC123"]);
    expect(r.dataLayer?.length).toBeGreaterThan(0);
  });

  it("loads nothing when Global Privacy Control is on", () => {
    const r = run(loaderScript("G-ABC1234", "GTM-ABC123")!, true);
    expect(r.added).toEqual([]);
    expect(r.dataLayer).toBeUndefined();
  });

  it("refuses IDs that are not Google's formats", () => {
    expect(loaderScript("G-1');alert(1);//", "nope")).toBeNull();
  });
});
