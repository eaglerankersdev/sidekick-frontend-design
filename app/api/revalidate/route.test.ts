import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag: (...a: unknown[]) => revalidateTag(...a) }));
vi.mock("next/server", () => ({ after: vi.fn() }));

import { sign } from "@/lib/signing";
import { POST } from "./route";

const SECRET = "test-revalidate-secret";
const call = (body: string, signature = sign(body, SECRET)) =>
  POST(new Request("https://sidekickgrp.com/api/revalidate", { method: "POST", body, headers: { "x-sidekick-signature": signature } }));

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    process.env.REVALIDATE_SECRET = SECRET;
    revalidateTag.mockClear();
  });

  it("refreshes signed, fresh tags", async () => {
    const body = JSON.stringify({ tags: ["industries", "path:/industries/towing"], ts: Math.floor(Date.now() / 1000) });
    const res = await call(body);
    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("path:/industries/towing", "max");
  });

  it("rejects a wrong signature, a replayed old body and a missing secret", async () => {
    const body = JSON.stringify({ tags: ["nav"], ts: Math.floor(Date.now() / 1000) });
    expect((await call(body, sign(body, "other-secret"))).status).toBe(401);
    expect((await call(body, "not-hex")).status).toBe(401);
    const old = JSON.stringify({ tags: ["nav"], ts: Math.floor(Date.now() / 1000) - 600 });
    expect((await call(old)).status).toBe(401);
    delete process.env.REVALIDATE_SECRET;
    expect((await call(body, sign(body, SECRET))).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("rejects malformed tag lists", async () => {
    const ts = Math.floor(Date.now() / 1000);
    for (const tags of [[], "nav", [1], Array(51).fill("x"), ["x".repeat(300)]]) {
      expect((await call(JSON.stringify({ tags, ts }))).status).toBe(400);
    }
  });
});
