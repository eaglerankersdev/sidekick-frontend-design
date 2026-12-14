import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
const jar = {
  set: vi.fn((n: string, v: string) => store.set(n, v)),
  get: (n: string) => (store.has(n) ? { value: store.get(n) } : undefined),
  delete: vi.fn((o: { name: string }) => store.delete(o.name)),
};
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1", host: "sidekickgrp.com" }),
  cookies: async () => jar,
}));
const { requestDeletionCode, verifyDeletionCode, confirmDeletion } = await import("./actions");

const json = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const KEY = "0b6c3f4e-8a52-4c1e-9d2f-2f4f1b7a9c10";

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.stubEnv("SIDEKICK_API_URL", "https://api.example.test/");
  vi.stubEnv("SIDEKICK_SITE_TOKEN", "site-token");
  fetchMock = vi.fn(async () => json(202, { challengeId: "ch_1", expiresAt: "2026-12-15T10:10:00Z" }));
  vi.stubGlobal("fetch", fetchMock);
  store.clear();
  jar.set.mockClear();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("requestDeletionCode", () => {
  it("asks for a deletion-worded code with the site token and the visitor's IP", async () => {
    expect(await requestDeletionCode(" sam@brightside.co ")).toEqual({ ok: true, challengeId: "ch_1", expiresAt: "2026-12-15T10:10:00Z" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.example.test/v1/public/account-codes");
    expect(JSON.parse(init.body)).toEqual({ email: "sam@brightside.co", purpose: "deletion" });
    expect(init.headers).toMatchObject({ authorization: "Bearer site-token", "x-sidekick-client-ip": "203.0.113.7" });
  });

  it("checks the email first and says when the site isn't configured", async () => {
    expect(await requestDeletionCode("nope")).toMatchObject({ ok: false, field: "email" });
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubEnv("SIDEKICK_SITE_TOKEN", "");
    expect(await requestDeletionCode("sam@brightside.co")).toMatchObject({ ok: false, error: expect.stringMatching(/isn't available/) });
  });
});

describe("verifyDeletionCode", () => {
  it("keeps the account token in an httpOnly cookie scoped to /delete-account and never returns it", async () => {
    fetchMock.mockResolvedValueOnce(json(200, { accountToken: "acct-secret", email: "sam@brightside.co", businesses: [] }));
    const r = await verifyDeletionCode("ch_1", "12 34 56");
    expect(r).toEqual({ ok: true, email: "sam@brightside.co" });
    expect(JSON.stringify(r)).not.toContain("acct-secret");
    expect(jar.set).toHaveBeenCalledWith("sk_delete", "acct-secret", expect.objectContaining({ httpOnly: true, secure: true, path: "/delete-account" }));
  });

  it("maps a wrong code to the code field", async () => {
    fetchMock.mockResolvedValueOnce(json(400, { code: "CODE_INVALID" }));
    expect(await verifyDeletionCode("ch_1", "000000")).toMatchObject({ ok: false, field: "code" });
  });
});

describe("confirmDeletion", () => {
  it("needs the exact words and a verified cookie before calling the API", async () => {
    expect(await confirmDeletion("delete my account", KEY)).toMatchObject({ ok: false, field: "confirmation" });
    expect(await confirmDeletion("DELETE MY ACCOUNT", KEY)).toMatchObject({ ok: false, expired: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("files the request with the account token and key, then drops the cookie", async () => {
    store.set("sk_delete", "acct-secret");
    fetchMock.mockResolvedValueOnce(json(202, { requestId: "0193b3a0-aaaa-7bbb-8ccc-000000000001", status: "confirmed", automatic: true }));
    expect(await confirmDeletion("DELETE MY ACCOUNT", KEY)).toEqual({ ok: true, requestId: "0193b3a0-aaaa-7bbb-8ccc-000000000001", automatic: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.example.test/v1/public/account-deletion");
    expect(JSON.parse(init.body)).toEqual({ confirmation: "DELETE MY ACCOUNT" });
    expect(init.headers).toMatchObject({ "x-sidekick-account-token": "acct-secret", "Idempotency-Key": KEY });
    expect(store.has("sk_delete")).toBe(false);
  });

  it("shows the businesses that still need another owner, and treats 401 as expired", async () => {
    store.set("sk_delete", "acct-secret");
    fetchMock.mockResolvedValueOnce(json(409, { code: "OWNER_TRANSFER_REQUIRED", businesses: [{ businessId: "b1", name: "Brightside Washing" }] }));
    expect(await confirmDeletion("DELETE MY ACCOUNT", KEY)).toEqual({ ok: false, blocked: ["Brightside Washing"] });
    fetchMock.mockResolvedValueOnce(json(401, { code: "ACCOUNT_TOKEN_INVALID" }));
    expect(await confirmDeletion("DELETE MY ACCOUNT", KEY)).toMatchObject({ ok: false, expired: true });
  });
});
