import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readCampaignTemplateCatalog } from "../src/lib/campaign-template-catalog";
import { CampaignCatalogStatus } from "../src/components/pipeline-os/campaign-template-catalog";
import { FlowComposer } from "../src/components/pipeline-os/campaign-flow-composer";
import { pipelineModuleDemo } from "../src/lib/pipeline-os/demo";
import { fundingPreset } from "../src/lib/campaign-presets";
import { defaultReminders } from "../src/lib/campaign-sequence";
test("catalog reads its own endpoint even when bootstrap has no templates, preserving financial and sequence data", async () => {
  const template = {
    ...fundingPreset,
    steps: defaultReminders,
    id: "fixture",
    version: 2,
  };
  let calls = 0;
  const result = await readCampaignTemplateCatalog(
    new AbortController().signal,
    async (input, init) => {
      calls++;
      assert.equal(input, "/api/campaign-templates");
      assert.equal(init?.cache, "no-store");
      assert(init?.signal);
      return Response.json({ templates: [template], assets: [] });
    },
  );
  assert.equal(calls, 1);
  assert.deepEqual(result.templates[0], template);
  assert.equal(result.templates[0].steps.length, 4);
});
test("failed, malformed and cancelled reads do not masquerade as an empty catalog", async () => {
  await assert.rejects(
    readCampaignTemplateCatalog(new AbortController().signal, async () =>
      Response.json({ error: "Session expired" }, { status: 401 }),
    ),
    /Session expired/,
  );
  await assert.rejects(
    readCampaignTemplateCatalog(new AbortController().signal, async () =>
      Response.json({}),
    ),
    /catálogo/,
  );
  const abort = new AbortController();
  abort.abort();
  let requests = 0;
  await assert.rejects(
    readCampaignTemplateCatalog(abort.signal, async () => {
      requests++;
      return Response.json({ templates: [], assets: [] });
    }),
    /abort/i,
  );
  assert.equal(requests, 0);
  const empty = await readCampaignTemplateCatalog(
    new AbortController().signal,
    async () => Response.json({ templates: [], assets: [] }),
  );
  assert.deepEqual(empty.templates, []);
});
test("loading, error and genuine empty catalog have distinct accessible messages", () => {
  const render = (ready: boolean, error?: string, empty = true) =>
    renderToStaticMarkup(
      createElement(CampaignCatalogStatus, {
        ready,
        error,
        empty,
        retry() {},
        locale: "es",
      }),
    );
  assert.match(render(false), /Cargando plantillas/);
  assert.doesNotMatch(render(false), /No hay plantillas/);
  assert.match(render(false, "Session expired"), /role="alert"/);
  assert.match(render(false, "Session expired"), /Reintentar plantillas/);
  assert.match(render(true), /No hay plantillas activas/);
  assert.equal(render(true, undefined, false), "");
});
test("composer without a selected template never pretends to be checking leads", () => {
  const { data } = pipelineModuleDemo();
  data.email_templates = [];
  const html = renderToStaticMarkup(
    createElement(FlowComposer, {
      data,
      locale: "es",
      contactIds: ["fixture"],
      close() {},
      done: async () => {},
    }),
  );
  assert.match(html, /Selecciona una plantilla para revisar/);
  assert.doesNotMatch(html, /Revisando datos de los leads/);
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled/);
});
