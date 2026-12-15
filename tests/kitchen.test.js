const test = require("node:test");
const assert = require("node:assert");
const { sortOldestFirst, friendlyMessage } = require("../logic.js");

const BASE = process.env.BASE_URL || "http://localhost:3001";
const KITCHEN = "kitchen-test"; // fake mock keys, safe to share
const CASHIER = "cashier-test";

test("sort: oldest order comes first", () => {
  const sorted = sortOldestFirst([
    { order_no: "A2", created_at: "2026-12-06T05:41:00.000Z" },
    { order_no: "A1", created_at: "2026-12-06T05:39:00.000Z" },
    { order_no: "A3", created_at: "2026-12-06T05:45:00.000Z" },
  ]);
  assert.deepStrictEqual(sorted.map(o => o.order_no), ["A1", "A2", "A3"]);
});

test("positive: kitchen key gets 200 and a list", async () => {
  const res = await fetch(BASE + "/api/v1/kitchen/orders", { headers: { "X-Staff-Key": KITCHEN } });
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray((await res.json()).data));
});

test("negative: cashier key on kitchen endpoint is rejected (403)", async () => {
  const res = await fetch(BASE + "/api/v1/kitchen/orders", { headers: { "X-Staff-Key": CASHIER } });
  assert.strictEqual(res.status, 403);
});

test("negative: missing key is rejected (401)", async () => {
  const res = await fetch(BASE + "/api/v1/kitchen/orders");
  assert.strictEqual(res.status, 401);
});

test("connection loss: unreachable server fails and gives a friendly message", async () => {
  await assert.rejects(fetch("http://localhost:1/api/v1/kitchen/orders"));
  assert.match(friendlyMessage(0), /Cannot reach the server/);
});

test("no prices: kitchen response contains no price fields", async () => {
  const res = await fetch(BASE + "/api/v1/kitchen/orders", { headers: { "X-Staff-Key": KITCHEN } });
  const text = JSON.stringify(await res.json());
  for (const word of ["price", "total", "unit_price", "line_total", "amount"]) {
    assert.ok(!text.includes(word), "found: " + word);
  }
});
