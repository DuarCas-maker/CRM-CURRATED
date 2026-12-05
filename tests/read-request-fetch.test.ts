import test from "node:test";
import assert from "node:assert/strict";
import { readRequestFetch } from "../src/lib/server/read-request-fetch";

test("abandoned reads stop before dispatching later catalog pages", async () => {
  const controller = new AbortController();
  let calls = 0;
  const fetchRead = readRequestFetch(
    controller.signal,
    async function (this: unknown) {
      assert.equal(this, globalThis);
      calls++;
      return Response.json([]);
    },
  );
  await fetchRead("https://fixture.test/page1");
  controller.abort();
  await assert.rejects(fetchRead("https://fixture.test/page2"), {
    name: "AbortError",
  });
  assert.equal(calls, 1);
});
test("caller or SDK cancellation also interrupts an in-flight read", async () => {
  for (const abort of ["request", "sdk"]) {
    const caller = new AbortController(),
      sdk = new AbortController();
    let dispatched = false;
    const fetchRead = readRequestFetch(caller.signal, async (_input, init) => {
      dispatched = true;
      return new Promise<Response>((_resolve, reject) => {
        init!.signal!.addEventListener(
          "abort",
          () => reject(init!.signal!.reason),
          { once: true },
        );
      });
    });
    const pending = fetchRead("https://fixture.test/catalog", {
      signal: sdk.signal,
    });
    assert(dispatched);
    (abort === "request" ? caller : sdk).abort();
    await assert.rejects(pending, { name: "AbortError" });
  }
});
test("Request input cancellation is retained and ordinary reads preserve options", async () => {
  const controller = new AbortController();
  controller.abort();
  let calls = 0;
  const fetchRead = readRequestFetch(
    undefined,
    async function (this: unknown, _input, init) {
      assert.equal(this, globalThis);
      assert.equal(init?.cache, "no-store");
      calls++;
      return Response.json({});
    },
  );
  await assert.rejects(
    fetchRead(
      new Request("https://fixture.test", { signal: controller.signal }),
    ),
    { name: "AbortError" },
  );
  await fetchRead("https://fixture.test", { cache: "no-store" });
  assert.equal(calls, 1);
});
