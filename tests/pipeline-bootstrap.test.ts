import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { readWorkspace } from "../src/lib/server/workspace";
import { demoWorkspace } from "../src/lib/demo";

const seed = demoWorkspace();
const id = "00000000-0000-4000-8000-000000000001";
function fixture(allowHistory = false) {
  const calls: string[] = [];
  const shallow = new Set([
    "operational_settings",
    "notification_preferences",
    "profiles",
    "mail_accounts",
    "lenders",
    "lender_contacts",
    "import_batches",
    "notifications",
    "mail_permissions",
    "brand_sender_capabilities",
  ]);
  const db = createClient("https://bootstrap.test", "fixture", {
    auth: { persistSession: false },
    global: {
      fetch: async (input) => {
        const url = new URL(String(input)),
          table = url.pathname.split("/").at(-1)!;
        calls.push(table);
        if (!allowHistory && !shallow.has(table))
          return Response.json(
            { code: "57014", message: "Historical read blocks entry" },
            { status: 400 },
          );
        let data: unknown = [];
        if (table === "notification_preferences")
          data = { internal: true, email: false, push: false, locale: "es" };
        if (table === "operational_settings") data = null;
        if (table === "profiles") data = [seed.profile];
        if (table === "mail_accounts") data = seed.accounts;
        if (table === "import_batches")
          data = [
            { id: "import-fixture", name: "Fixture", status: "completed" },
          ];
        if (table === "opportunity_workspace")
          data = [{ ...seed.opportunities[0], id, handed_off_at: null }];
        if (table === "mail_access_context")
          data = { area: "seller", can_write: false };
        return Response.json(data, { headers: { "Content-Range": "0-0/1" } });
      },
    },
  });
  return { db, calls };
}
test("pipeline bootstrap opens without reading case history or per-case access", async () => {
  const f = fixture();
  const data = await readWorkspace(
    f.db,
    seed.profile,
    new URLSearchParams("view=pipeline&bootstrap=1"),
  );
  assert.equal(data.profile.id, seed.profile.id);
  assert.equal(data.pipeline_bootstrap, true);
  assert.equal(data.demo, false);
  assert.equal(data.preferences.locale, "es");
  assert.deepEqual(data.profiles, [seed.profile]);
  assert.equal(data.accounts.length, seed.accounts.length);
  assert.equal(data.imports.length, 1);
  assert(!("listTotal" in data));
  assert(!("hasMore" in data));
  assert.deepEqual(data.opportunities, []);
  assert.deepEqual(data.conversations, []);
  assert.deepEqual(data.messages, []);
  assert(
    !f.calls.some((x) =>
      /opportunity|mail_access_context|mail_conversations|messages|campaign_workspace|underwriting/.test(
        x,
      ),
    ),
  );
});
test("bootstrap cannot suppress the full authenticated case read", async () => {
  const f = fixture(true);
  const data = await readWorkspace(
    f.db,
    seed.profile,
    new URLSearchParams({ view: "pipeline", bootstrap: "1", case: id }),
  );
  assert.equal(data.opportunities[0].id, id);
  assert(!data.pipeline_bootstrap);
  assert(f.calls.includes("mail_access_context"));
  assert(f.calls.includes("mail_conversations_visible"));
});
test("bootstrap flag alone never changes the normal CRM read", async () => {
  const f = fixture(true);
  const data = await readWorkspace(
    f.db,
    seed.profile,
    new URLSearchParams("view=reports&bootstrap=1"),
  );
  assert(!data.pipeline_bootstrap);
  assert(f.calls.includes("opportunity_workspace"));
});
