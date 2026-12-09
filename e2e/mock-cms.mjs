// Stand-in for SideKick CMS in e2e: the read-only REST shapes the website uses, served from e2e/cms-fixture.json.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const fixture = JSON.parse(readFileSync(new URL("./cms-fixture.json", import.meta.url), "utf8"));
const PORT = Number(process.env.MOCK_CMS_PORT ?? 4998);

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const send = (status, body) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
  const global = url.pathname.match(/^\/api\/globals\/([\w-]+)$/);
  if (global) return fixture.globals[global[1]] ? send(200, fixture.globals[global[1]]) : send(404, { errors: [] });
  const list = url.pathname.match(/^\/api\/([\w-]+)$/);
  if (!list || !fixture.collections[list[1]]) return send(404, { errors: [] });
  let docs = fixture.collections[list[1]];
  for (const [key, value] of url.searchParams) {
    const m = key.match(/^where\[(\w+)\]\[equals\]$/);
    if (m) docs = docs.filter((d) => String(d[m[1]]) === value);
  }
  const sort = url.searchParams.get("sort");
  if (sort) docs = [...docs].sort((a, b) => (a[sort] ?? 0) - (b[sort] ?? 0));
  const limit = Number(url.searchParams.get("limit") ?? 10);
  send(200, { docs: docs.slice(0, limit), totalDocs: docs.length, totalPages: Math.max(1, Math.ceil(docs.length / limit)), page: 1 });
}).listen(PORT, "127.0.0.1", () => console.log(`mock CMS on ${PORT}`));
