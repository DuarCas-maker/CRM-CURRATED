import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { campaignRead } from "../src/lib/campaign-read";

test("a stalled campaign GET settles by deadline even if transport ignores abort", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let calls = 0;
  try {
    const promise = campaignRead("/api/campaigns/control", undefined, {
      timeoutMs: 30000,
      fetchImpl: async () => {
        calls++;
        return new Promise<Response>(() => {});
      },
    });
    const rejected = assert.rejects(promise, /Loading took too long/);
    mock.timers.tick(30001);
    await rejected;
    assert.equal(calls, 1, "read timeouts do not retry or send commands");
  } finally {
    mock.timers.reset();
  }
});
test("leaving campaigns cancels its request and successful reads preserve real payloads", async () => {
  const controller = new AbortController();
  const pending = campaignRead("/api/campaigns/flow", controller.signal, {
    fetchImpl: async () => new Promise<Response>(() => {}),
  });
  const rejected = assert.rejects(pending, { name: "AbortError" });
  controller.abort();
  await rejected;
  const result = await campaignRead("/api/campaigns/control", undefined, {
    fetchImpl: async (_input, init) => {
      assert.equal(init?.cache, "no-store");
      return Response.json({ total: 7 });
    },
  });
  assert.deepEqual(result, { total: 7 });
  await assert.rejects(
    campaignRead("/api/campaigns/control", undefined, {
      fetchImpl: async () =>
        Response.json({ error: "Fixture permission denied" }, { status: 403 }),
    }),
    /Fixture permission denied/,
  );
});
