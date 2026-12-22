import test from "node:test";
import assert from "node:assert/strict";
import { obtainGarminToken, databaseIsReady, isAuthorized } from "../src/index.js";

test("Garmin token exchange sends API key in Authorization header and does not expose token", async () => {
  let captured;
  const result = await obtainGarminToken("secret-key", async (url, options) => {
    captured = { url, options };
    return new Response("opaque-access-token", { status: 200 });
  });
  assert.equal(result.ok, true);
  assert.match(captured.options.headers.Authorization, /^ApiKey secret-key$/);
  assert.equal(captured.options.method, "POST");
  assert.equal(Object.hasOwn(result, "token"), false);
});

test("Garmin token exchange handles JSON token responses", async () => {
  const result = await obtainGarminToken("secret-key", async () =>
    new Response(JSON.stringify({ access_token: "opaque-access-token" }), { status: 200 })
  );
  assert.equal(result.ok, true);
});

test("Garmin token exchange reports upstream failures without returning body", async () => {
  const result = await obtainGarminToken("secret-key", async () =>
    new Response("private upstream error detail", { status: 401 })
  );
  assert.deepEqual(result, { ok: false, status: 401 });
});

test("database readiness is false when binding is absent or query fails", async () => {
  assert.equal(await databaseIsReady(null), false);
  assert.equal(await databaseIsReady({ prepare: () => ({ first: async () => { throw new Error("offline"); } }) }), false);
});

test("database readiness runs a harmless probe", async () => {
  let sql;
  const db = { prepare(query) { sql = query; return { first: async () => ({ ok: 1 }) }; } };
  assert.equal(await databaseIsReady(db), true);
  assert.equal(sql, "SELECT 1 AS ok");
});

test("admin route authorization requires exact configured bearer token", () => {
  const env = { SCI_ADMIN_TOKEN: "long-random-secret" };
  assert.equal(isAuthorized(new Request("https://worker.test", { headers: { authorization: "Bearer long-random-secret" } }), env), true);
  assert.equal(isAuthorized(new Request("https://worker.test"), env), false);
  assert.equal(isAuthorized(new Request("https://worker.test", { headers: { authorization: "Bearer wrong" } }), env), false);
});
