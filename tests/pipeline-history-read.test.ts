import test from "node:test";
import assert from "node:assert/strict";
import { pipelinePerformanceFixture } from "./fixtures/pipeline-performance";
import { readPipelineBoard } from "../src/lib/server/pipeline-os-module";
import { readTasksOverview } from "../src/lib/server/pipeline-tasks";
import { parseTaskOverviewQuery } from "../src/lib/pipeline-os/tasks-overview";
import { readMasterPipeline } from "../src/lib/server/pipeline-master";
import { parseMasterQuery } from "../src/lib/pipeline-os/master-pipeline";
for (const kind of ["board", "tasks", "master"] as const) {
  test(
    kind + " keeps complete history without repeating remote COUNT",
    async () => {
      const f = pipelinePerformanceFixture({
        count: 73,
        cap: 17,
        rejectCountedHistory: true,
      });
      const result =
        kind === "board"
          ? await readPipelineBoard(f.client, f.profile)
          : kind === "tasks"
            ? await readTasksOverview(
                f.client,
                f.profile,
                parseTaskOverviewQuery(new URLSearchParams()),
              )
            : await readMasterPipeline(
                f.client,
                f.profile,
                parseMasterQuery(new URLSearchParams("tab=tasks")),
              );
      assert.equal("totals" in result ? result.totals.leads : result.total, 73);
      assert(
        f.calls
          .filter((c) =>
            ["messages", "documents", "case_events"].includes(c.table),
          )
          .every((c) => !c.exact),
      );
      assert(f.calls.every((c) => !c.batch || c.batch.length <= 50));
    },
  );
}

import { readHistoryPages } from "../src/lib/server/pipeline-history";
for (const cap of [1, 17, 500])
  test("history keyset preserves every row at cap " + cap, async () => {
    const source = Array.from({ length: 73 }, (_, i) => ({
      id: String(i).padStart(4, "0"),
    }));
    let reads = 0;
    const rows = await readHistoryPages(async (after) => {
      reads++;
      return source.filter((r) => !after || r.id > after).slice(0, cap);
    });
    assert.deepEqual(rows, source);
    assert.equal(reads, Math.ceil(73 / cap) + 1);
  });
test("history errors and invalid progress never become partial success", async () => {
  await assert.rejects(
    readHistoryPages(async (after) => {
      if (after) throw Error("page failed");
      return [{ id: "a" }];
    }),
    /page failed/,
  );
  await assert.rejects(
    readHistoryPages(async () => [{ id: "a" }, { id: "a" }]),
    /Catalog changed/,
  );
  await assert.rejects(
    readHistoryPages(async () => [{ id: "b" }, { id: "a" }]),
    /Catalog changed/,
  );
  await assert.rejects(
    readHistoryPages(async () => [{ id: "a" }, { id: "b" }], 1),
    /exceeds the limit/,
  );
});

test("Master never repeats the lead COUNT already removed from Tasks", async () => {
  const f = pipelinePerformanceFixture({
    count: 351,
    cap: 17,
    rejectCountedLeads: true,
  });
  const result = await readMasterPipeline(
    f.client,
    f.profile,
    parseMasterQuery(new URLSearchParams("tab=tasks")),
  );
  assert.equal(result.total, 351);
  const reads = f.calls.filter((c) => c.table === "lead_workspace");
  assert(reads.length > 1);
  assert(reads.every((c) => !c.exact));
});
