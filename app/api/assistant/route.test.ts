import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { POST } = await import("./route");

const ask = (messages: unknown, headers: Record<string, string> = {}) =>
  POST(new Request("https://sidekickgrp.com/api/assistant", { method: "POST", headers: { "content-type": "application/json", host: "sidekickgrp.com", "x-forwarded-for": "203.0.113.7, 10.0.0.1", ...headers }, body: JSON.stringify({ messages }) }));
const q = [{ role: "user", content: "What is SideKick?" }];

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.stubEnv("SIDEKICK_API_URL", "https://api.example.test/");
  vi.stubEnv("SIDEKICK_SITE_TOKEN", "site-token");
  vi.stubEnv("OPENAI_API_KEY", "must-not-be-used");
  fetchMock = vi.fn(async () => new Response("SideKick is a CRM.", { headers: { "content-type": "text/plain" } }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/assistant", () => {
  it("answers through the SideKick API with the site token, the visitor's IP and the site's knowledge", async () => {
    const res = await ask(q);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("SideKick is a CRM.");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.example.test/v1/public/site-assistant");
    expect(init.headers).toMatchObject({ authorization: "Bearer site-token", "x-sidekick-client-ip": "203.0.113.7" });
    const sent = JSON.parse(init.body);
    expect(sent.messages).toEqual(q);
    expect(sent.instructions.length).toBeGreaterThan(1000);
    expect(sent.instructions.length).toBeLessThanOrEqual(24000); // the API's limit
  });

  it("maps the API's refusals to the visitor's words", async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"code":"RATE_LIMITED"}', { status: 429 }));
    const limited = await ask(q);
    expect([limited.status, await limited.text()]).toEqual([429, expect.stringContaining("asked a lot of questions")]);
    fetchMock.mockResolvedValueOnce(new Response('{"code":"ASSISTANT_UNAVAILABLE"}', { status: 502 }));
    const down = await ask(q);
    expect([down.status, await down.text()]).toEqual([502, expect.stringContaining("couldn't answer")]);
    fetchMock.mockRejectedValueOnce(new Error("network"));
    expect((await ask(q)).status).toBe(502);
  });

  it("rejects other sites, bad bodies and a missing configuration without calling the API", async () => {
    expect((await ask(q, { origin: "https://evil.example" })).status).toBe(403);
    expect((await ask([{ role: "assistant", content: "hi" }])).status).toBe(400);
    expect((await ask([])).status).toBe(400);
    vi.stubEnv("SIDEKICK_SITE_TOKEN", "");
    expect((await ask(q)).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
