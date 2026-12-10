import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { assessImportEmails } from "../src/lib/import-email-assessment";
import { ImportEmailAssessment } from "../src/components/import-email-assessment";
import {
  CampaignImportHistoryRow,
  ImportVerificationSummary,
  importVerificationCounts,
} from "../src/components/pipeline-os/campaign-import-history";
test("all 969 rows are assessed, not only the first preview sample; syntax is distinct from verification", () => {
  const rows = Array.from({ length: 969 }, (_, i) => ({
    Email: i < 199 ? `lead-${i}@example.test` : "",
  }));
  const summary = assessImportEmails(rows, "Email")!;
  assert.deepEqual(summary, {
    column: "Email",
    total: 969,
    missing: 770,
    invalid: 0,
    validRows: 199,
    uniqueEmails: 199,
    duplicateRows: 0,
  });
  assert.doesNotMatch(JSON.stringify(summary), /example\.test/);
  const html = renderToStaticMarkup(
    createElement(ImportEmailAssessment, {
      assessment: summary,
      column: "Email",
      locale: "es",
    }),
  );
  assert.match(html, /969/);
  assert.match(html, /199/);
  assert.match(html, /770/);
  assert.match(html, /no es un resultado de Bouncer/);
  const different = renderToStaticMarkup(
    createElement(ImportEmailAssessment, {
      assessment: summary,
      column: "Alternate",
      locale: "es",
    }),
  );
  assert.doesNotMatch(different, /770|199/);
  assert.match(different, /muestra del archivo/);
});
test("email assessment normalizes duplicates, separates missing and malformed values, and never invents an email column", () => {
  assert.deepEqual(
    assessImportEmails(
      [
        { Email: " A@example.test " },
        { Email: "a@EXAMPLE.test" },
        { Email: "  " },
        { Email: "not-an-address" },
      ],
      "Email",
    ),
    {
      column: "Email",
      total: 4,
      missing: 1,
      invalid: 1,
      validRows: 2,
      uniqueEmails: 1,
      duplicateRows: 1,
    },
  );
  assert.equal(assessImportEmails([{ Name: "Example" }], ""), null);
});
test("completed file with errors never claims every row was imported or verified", () => {
  const batch = {
    id: "fixture",
    name: "Example.csv",
    status: "completed",
    total: 969,
    processed: 969,
    imported: 198,
    duplicates: 1,
    errors: 770,
    skipped: 0,
    created_at: "2026-12-10T00:00:00Z",
  };
  const html = renderToStaticMarkup(
    createElement(CampaignImportHistoryRow, {
      batch,
      locale: "es",
      demo: false,
      canReview: true,
    }),
  );
  assert.match(html, /969\/969/);
  assert.match(html, /filas revisadas/);
  assert.match(html, /Archivo revisado con errores/);
  assert.match(html, /198.*leads nuevos/);
  assert.match(html, /770.*filas con errores/);
  assert.match(html, /1.*duplicados o ya conocidos/);
  assert.doesNotMatch(html, /completed|969 correos verificados/);
  const noErrors = renderToStaticMarkup(
    createElement(CampaignImportHistoryRow, {
      batch: { ...batch, errors: 0 },
      locale: "es",
      demo: false,
      canReview: false,
    }),
  );
  assert.doesNotMatch(noErrors, /Archivo revisado con errores|<details/);
  assert.match(noErrors, /0 filas con errores/);
});
test("verification counts are separate from processed rows and missing payload is never a healthy zero", () => {
  const counts = {
    unique_contacts: 198,
    valid: 175,
    invalid: 4,
    uncertain: 19,
    pending: 0,
    running: 0,
    attention: 0,
    excluded: 0,
  };
  assert.deepEqual(importVerificationCounts(counts), counts);
  assert.throws(() => importVerificationCounts({}), /No se pudo/);
  assert.throws(
    () => importVerificationCounts({ ...counts, valid: -1 }),
    /No se pudo/,
  );
  const html = renderToStaticMarkup(
    createElement(ImportVerificationSummary, { counts, locale: "es" }),
  );
  assert.match(html, /198/);
  assert.match(html, /175/);
  assert.match(html, /19/);
  assert.match(html, /no es un contador de créditos/);
});
