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

test("Board uses one complete RLS history stream and excludes unrelated evidence", async () => {
  const f = pipelinePerformanceFixture({ count: 351, cap: 500 });
  f.tables.messages.push({
    id: "zz-unrelated",
    conversation_id: "archived-conversation",
    direction: "outbound",
    status: "sent",
    sent_at: "2026-11-18T12:00:00Z",
  });
  f.tables.documents = [
    {
      id: "zz-document",
      opportunity_id: "excluded-case",
      kind: "bank_statement",
      status: "approved",
      storage_path: "excluded",
    },
  ];
  let snapshot: { messages: { id: string }[] } | undefined;
  const a = await readPipelineBoard(
    f.client,
    f.profile,
    { group: "files" },
    50,
    true,
    (mail) => {
      snapshot = mail;
    },
  );
  assert.equal(a.total, 351);
  const history = f.calls.filter((c) =>
    ["messages", "documents", "case_events"].includes(c.table),
  );
  assert(
    history.every((c) => !c.batch),
    "avoid repeated per-ID history batches",
  );
  assert.equal(history.filter((c) => c.table === "messages").length, 2);
  assert(a.rows.every((r) => r.approvedCount === 0));
  assert(snapshot && !snapshot.messages.some((m) => m.id === "zz-unrelated"));
});

test("an incomplete history relationship cannot be hidden as an empty successful result", async () => {
 const f=pipelinePerformanceFixture({count:1});f.tables.documents=[{id:"bad-history-id"}];
 await assert.rejects(readPipelineBoard(f.client,f.profile),/Incomplete history metadata/);
});
