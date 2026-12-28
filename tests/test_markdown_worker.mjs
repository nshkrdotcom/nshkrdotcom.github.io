// Focused regression checks for representation negotiation; no network calls.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const source = await readFile(new URL("../cloudflare/markdown-worker/src/index.js", import.meta.url), "utf8");
const { default: worker } = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const calls = [];
let replies = [];
globalThis.fetch = async (request) => {
  calls.push(request);
  const reply = replies.shift();
  assert.ok(reply, `Unexpected fetch: ${request.url}`);
  return new Response(reply.status === 304 ? null : reply.body || "", {
    status: reply.status || 200,
    headers: reply.headers || { "Content-Type": "text/plain" },
  });
};
async function run(path, accept, responses, options = {}, env = {}) {
  calls.length = 0;
  replies = [...responses];
  return worker.fetch(new Request(`https://nshkr.com${path}`, { headers: { Accept: accept }, ...options }), env);
}
let response = await run("/composition/", "text/markdown", [{ body: "# The Grand Composition" }]);
assert.equal(new URL(calls[0].url).pathname, "/composition/index.md");
assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");
assert.equal(response.headers.get("Link"), '<https://nshkr.com/composition/>; rel="canonical"');
assert.equal(response.headers.get("Vary"), "Accept");

response = await run("/lab/index.md?source=reader", "*/*", [{ body: "# Lab", headers: { "Content-Type": "text/plain", Vary: "Accept-Encoding" } }]);
assert.equal(calls.length, 1);
assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");
assert.equal(response.headers.get("Link"), '<https://nshkr.com/lab/>; rel="canonical"');
assert.equal(response.headers.get("Vary"), "Accept-Encoding, Accept");

for (const path of ["/", "/index.md"]) {
  response = await run(path, "text/markdown", [{ body: "# Home" }]);
  assert.equal(response.headers.get("Link"), '<https://nshkr.com/>; rel="canonical"');
}
for (const accept of ["text/html, text/markdown", "*/*", "text/markdown;q=0", "text/html;q=1,text/markdown;q=0.9", "text/markdown;q=2"]) {
  await run("/lab/", accept, [{ body: "HTML", headers: { "Content-Type": "text/html" } }]);
  assert.equal(new URL(calls[0].url).pathname, "/lab/", accept);
}
await run("/lab", "text/html;q=0,text/markdown;q=0.8,*/*;q=1", [{ body: "# Lab" }]);
assert.equal(new URL(calls[0].url).pathname, "/lab/index.md");

for (const path of ["/css/theme.css", "/assets/og-field-instrument.png", "/feed.xml", "/composition/attempt-model.exs"]) {
  await run(path, "text/markdown", [{ body: "asset" }], {}, { LOCAL_DEV_MARKDOWN: "true" });
  assert.equal(new URL(calls[0].url).pathname, path);
  assert.equal(calls.length, 1);
}
for (const first of [{ status: 404, body: "Missing" }, { status: 200, body: "<html>Fallback</html>", headers: { "Content-Type": "text/html" } }]) {
  response = await run("/missing/", "text/markdown", [first, { body: "HTML", headers: { "Content-Type": "text/html" } }]);
  assert.equal(calls.length, 2);
  assert.equal(response.headers.get("Content-Type"), "text/html");
  assert.equal(response.headers.get("Link"), null);
}
response = await run("/composition/", "text/markdown", [{ status: 304, headers: { ETag: '"model"' } }]);
assert.equal(response.status, 304);
assert.equal(calls.length, 1);
assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");

response = await run("/lab/", "text/markdown", [{ body: "body" }], { method: "HEAD" });
assert.equal(await response.text(), "");
assert.equal(calls[0].method, "HEAD");
await run("/lab/", "text/markdown", [{ body: "posted" }], { method: "POST", body: "request" });
assert.equal(new URL(calls[0].url).pathname, "/lab/");
assert.equal(calls[0].method, "POST");

response = await run("/composition/", "text/markdown", [{ body: "# Composition" }], {}, { ORIGIN_BASE_URL: "https://origin.example" });
assert.equal(new URL(calls[0].url).origin, "https://origin.example");
assert.equal(response.headers.get("Link"), '<https://nshkr.com/composition/>; rel="canonical"');
console.log("Markdown worker: negotiation, canonical headers, direct Markdown, assets, HEAD, 304, and HTML fallback passed.");
