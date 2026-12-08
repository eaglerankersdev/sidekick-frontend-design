import { describe, expect, it, vi } from "vitest";

const enable = vi.fn();
vi.mock("next/headers", () => ({ draftMode: async () => ({ enable }) }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error(`REDIRECT ${to}`); } }));

import { sign } from "@/lib/signing";
import { GET } from "./route";

process.env.PREVIEW_SECRET = "test-preview-secret";
const link = (path: string, exp = Math.floor(Date.now() / 1000) + 300, sig = sign(`${path}.${exp}`, "test-preview-secret")) =>
  new Request(`https://sidekickgrp.com/api/preview?path=${encodeURIComponent(path)}&exp=${exp}&sig=${sig}`);

describe("GET /api/preview", () => {
  it("enables draft mode for a valid, unexpired link and returns to that page", async () => {
    await expect(GET(link("/industries/towing"))).rejects.toThrow("REDIRECT /industries/towing");
    expect(enable).toHaveBeenCalledOnce();
  });

  it("refuses expired, too-long-lived, tampered and off-site links", async () => {
    enable.mockClear();
    const now = Math.floor(Date.now() / 1000);
    expect((await GET(link("/about", now - 1))).status).toBe(401);
    expect((await GET(link("/about", now + 3600))).status).toBe(401);
    expect((await GET(link("/about", now + 60, sign("/pricing." + (now + 60), "test-preview-secret")))).status).toBe(401);
    for (const path of ["//evil.example.com", "https://evil.example.com", "/\\evil.example.com"]) expect((await GET(link(path))).status).toBe(401);
    expect(enable).not.toHaveBeenCalled();
  });
});
