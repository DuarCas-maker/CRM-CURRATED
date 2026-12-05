import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

if (!process.execArgv.includes("--experimental-test-module-mocks")) {
  test("campaign polling waits for a pending read before scheduling another", () => {
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    const output = execFileSync(
      process.execPath,
      [
        "--import",
        "./tests/offline.mjs",
        "--import",
        "tsx",
        "--experimental-test-module-mocks",
        "--test",
        "tests/campaign-poll.test.ts",
      ],
      { env, encoding: "utf8", windowsHide: true, timeout: 30000 },
    );
    assert.match(output, /# fail 0/);
  });
} else {
  test("slow initial reads, background tabs and cleanup do not start overlapping refreshes", async () => {
    let effect: (() => void | (() => void)) | undefined;
    const react = mock.module("react", {
      namedExports: {
        useEffect: (fn: () => void | (() => void)) => {
          effect = fn;
        },
      },
    });
    const previous = globalThis.document;
    globalThis.document = { hidden: false } as Document;
    mock.timers.enable({ apis: ["setInterval"] });
    try {
      const { useCampaignPolling } = await import("../src/lib/campaign-poll");
      let requests = 0;
      const refresh = () => {
        requests++;
      };
      useCampaignPolling(true, false, refresh);
      let cleanup = effect?.();
      mock.timers.tick(90000);
      assert.equal(requests, 0, "initial loading must not restart the request");
      cleanup?.();
      useCampaignPolling(false, false, refresh);
      cleanup = effect?.();
      mock.timers.tick(30000);
      assert.equal(requests, 1);
      cleanup?.();
      useCampaignPolling(true, false, refresh);
      cleanup = effect?.();
      mock.timers.tick(90000);
      assert.equal(requests, 1, "pending refresh must not overlap another");
      cleanup?.();
      useCampaignPolling(false, false, refresh);
      cleanup = effect?.();
      Object.defineProperty(document, "hidden", {
        value: true,
        configurable: true,
      });
      mock.timers.tick(60000);
      assert.equal(requests, 1);
      Object.defineProperty(document, "hidden", {
        value: false,
        configurable: true,
      });
      mock.timers.tick(30000);
      assert.equal(requests, 2);
      cleanup?.();
      mock.timers.tick(90000);
      assert.equal(requests, 2);
      useCampaignPolling(false, false, refresh, 15000);
      cleanup = effect?.();
      mock.timers.tick(15000);
      assert.equal(requests, 3);
      cleanup?.();
      useCampaignPolling(true, false, refresh, 15000);
      cleanup = effect?.();
      mock.timers.tick(60000);
      assert.equal(requests, 3);
      cleanup?.();
    } finally {
      mock.timers.reset();
      react.restore();
      globalThis.document = previous;
    }
  });
}
