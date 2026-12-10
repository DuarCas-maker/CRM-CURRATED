import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
if (!process.execArgv.includes("--experimental-test-module-mocks"))
  test("actual preview endpoint reports complete email assessment and returns only its preview rows", () => {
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
        "tests/import-preview-assessment-http.test.ts",
      ],
      { env, encoding: "utf8", windowsHide: true, timeout: 30000 },
    );
    assert.match(output, /# fail 0/);
  });
else
  test("preview is session/origin protected and analysis does not send to Bouncer or change input", async () => {
    const real = await import("../src/lib/server/supabase");
    let status = 401,
      role = "superadmin";
    const old = process.env.APP_ORIGIN;
    process.env.APP_ORIGIN = "https://crm.example.test";
    const session = mock.module("../src/lib/server/supabase.ts", {
      namedExports: {
        ...real,
        requireUser: async () => {
          if (status) throw new real.HttpError(status, "fixture");
          return { profile: { role } };
        },
      },
    });
    try {
      const { POST } = await import("../src/app/api/import/preview/route");
      const csv =
        "Email,Company\n" +
        Array.from(
          { length: 969 },
          (_, i) => `${i < 199 ? "lead-" + i + "@example.test" : ""},Example`,
        ).join("\n");
      const req = (origin = "https://crm.example.test") => {
        const form = new FormData();
        form.set("file", new File([csv], "Example.csv"));
        return new Request("https://crm.example.test/api/import/preview", {
          method: "POST",
          headers: { origin },
          body: form,
        });
      };
      assert.equal(
        (await POST(req("https://external.example.test"))).status,
        403,
      );
      assert.equal((await POST(req())).status, 401);
      status = 0;
      role = "seller";
      assert.equal((await POST(req())).status, 403);
      role = "superadmin";
      const response = await POST(req());
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.total, 969);
      assert.equal(body.rows.length, 10);
      assert.equal(body.email_assessment.missing, 770);
      assert.equal(body.email_assessment.uniqueEmails, 199);
      assert.equal(body.rows[0].Email, "lead-0@example.test");
      assert.equal(body.rows[0].Company, "Example");
    } finally {
      session.restore();
      if (old === undefined) delete process.env.APP_ORIGIN;
      else process.env.APP_ORIGIN = old;
    }
  });
