import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./status-page.mjs";

const env = {
  RELAY_MQTT: "https://relay.example.org/mqtt",
  ASSETS: { fetch: async () => new Response("asset") },
};

test("a page load is served from the assets", async () => {
  const res = await worker.fetch(new Request("https://status.example.org/"), env);
  assert.equal(await res.text(), "asset");
});

test("a WebSocket upgrade goes to the relay", async (t) => {
  const real = globalThis.fetch;
  t.after(() => { globalThis.fetch = real; });
  let seen;
  globalThis.fetch = async (request) => { seen = request; return new Response("relay"); };
  const res = await worker.fetch(new Request("https://status.example.org/", { headers: { Upgrade: "WebSocket" } }), env);
  assert.equal(await res.text(), "relay");
  assert.equal(seen.url, "https://relay.example.org/mqtt");
  assert.equal(seen.headers.get("Upgrade"), "WebSocket");
});
