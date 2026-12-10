import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { fundingPreset } from "../src/lib/campaign-presets";
import { defaultReminders } from "../src/lib/campaign-sequence";
if (!process.execArgv.includes("--experimental-test-module-mocks"))
  test("real catalog endpoint: authenticated, paginated and separate from bootstrap/history", () => {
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
        "tests/campaign-template-catalog-http.test.ts",
      ],
      { env, encoding: "utf8", windowsHide: true, timeout: 30000 },
    );
    assert.match(output, /# fail 0/);
  });
else
  test("GET list uses only user-scoped template tables, all pages and full fields; history remains compatible", async () => {
    const real = await import("../src/lib/server/supabase");
    let status = 401,
      role = "superadmin",
      failure = false,
      total = 1001;
    const calls: URL[] = [];
    const template = {
      ...fundingPreset,
      steps: defaultReminders,
      id: randomUUID(),
      version: 4,
      archived_at: null,
      asset_ids: [],
    };
    const db = createClient("https://catalog.fixture.test", "fixture", {
      auth: { persistSession: false },
      global: {
        fetch: async (input, init) => {
          const u = new URL(String(input));
          calls.push(u);
          assert.equal(init?.method || "GET", "GET");
          const table = u.pathname.split("/").at(-1);
          assert(
            [
              "email_templates",
              "campaign_assets",
              "email_template_versions",
            ].includes(table!),
          );
          if (failure)
            return Response.json(
              { code: "57014", message: "Fixture timeout" },
              { status: 400 },
            );
          if (table === "email_template_versions")
            return Response.json([{ version: 4, snapshot: template }]);
          if (table === "campaign_assets")
            return Response.json([{ id: "asset-fixture", name: "Example" }]);
          const offset = Number(u.searchParams.get("offset") || 0);
          assert.equal(u.searchParams.get("order"), "id.asc");
          assert.match(u.searchParams.get("select") || "", /steps/);
          assert.match(u.searchParams.get("select") || "", /funding_model/);
          return Response.json(
            Array.from(
              { length: Math.min(1000, Math.max(0, total - offset)) },
              (_, i) => ({ ...template, id: `fixture-${offset + i}` }),
            ),
          );
        },
      },
    });
    const auth = mock.module("../src/lib/server/supabase.ts", {
      namedExports: {
        ...real,
        requireUser: async (options: any) => {
          assert.equal(typeof options.fetchImpl, "function");
          if (status) throw new real.HttpError(status, "Fixture session");
          return { db, profile: { role } };
        },
      },
    });
    try {
      const { GET } = await import("../src/app/api/campaign-templates/route");
      const req = (query = "") =>
        new Request("https://crm.example.test/api/campaign-templates" + query);
      assert.equal((await GET(req())).status, 401);
      status = 403;
      assert.equal((await GET(req())).status, 403);
      status = 0;
      role = "seller";
      assert.equal((await GET(req())).status, 403);
      assert.equal(calls.length, 0);
      role = "superadmin";
      const success = await GET(req());
      assert.equal(success.status, 200);
      assert.match(success.headers.get("cache-control")!, /private.*no-store/);
      const data = await success.json();
      assert.equal(data.templates.length, 1001);
      assert.deepEqual(
        data.templates[0].funding_model,
        fundingPreset.funding_model,
      );
      assert.equal(data.templates[0].steps.length, 4);
      assert.equal(data.assets.length, 1);
      assert.equal(
        calls.filter((u) => u.pathname.endsWith("email_templates")).length,
        2,
      );
      const history = await GET(req("?id=" + template.id));
      assert.equal(history.status, 200);
      assert.equal((await history.json())[0].version, 4);
      failure = true;
      const failed = await GET(req());
      assert.notEqual(failed.status, 200);
      assert(!("templates" in (await failed.json())));
      failure = false;
      total = 0;
      const empty = await GET(req());
      assert.deepEqual((await empty.json()).templates, []);
    } finally {
      auth.restore();
    }
  });
