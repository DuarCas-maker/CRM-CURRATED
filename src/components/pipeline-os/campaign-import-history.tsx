"use client";
import { useEffect, useState } from "react";
import type { ImportBatch, Locale } from "@/lib/domain";
import { campaignRead } from "@/lib/campaign-read";
import { importCampaignHref } from "@/lib/campaign-import";
import { t } from "../ui";
export interface ImportVerificationCounts {
  unique_contacts: number;
  valid: number;
  invalid: number;
  uncertain: number;
  pending: number;
  running: number;
  attention: number;
  excluded: number;
}
export function importVerificationCounts(
  value: unknown,
): ImportVerificationCounts {
  const keys = [
    "unique_contacts",
    "valid",
    "invalid",
    "uncertain",
    "pending",
    "running",
    "attention",
    "excluded",
  ] as const;
  if (
    !value ||
    typeof value !== "object" ||
    !keys.every(
      (key) =>
        Number.isSafeInteger((value as Record<string, unknown>)[key]) &&
        Number((value as Record<string, unknown>)[key]) >= 0,
    )
  )
    throw Error(
      "No se pudo consultar la clasificación del lote. / Could not read batch classification.",
    );
  return value as ImportVerificationCounts;
}
export function ImportVerificationSummary({
  counts,
  locale,
}: {
  counts: ImportVerificationCounts;
  locale: Locale;
}) {
  const labels: [keyof ImportVerificationCounts, string, string][] = [
    [
      "unique_contacts",
      "Correos únicos incorporados",
      "Unique imported emails",
    ],
    ["valid", "Válidos", "Valid"],
    [
      "uncertain",
      "Dudosos o sin resultado concluyente",
      "Risky or inconclusive",
    ],
    ["invalid", "Inválidos", "Invalid"],
    ["pending", "Por verificar", "Awaiting verification"],
    ["running", "En verificación", "Verification in progress"],
    ["attention", "Requieren revisión técnica", "Need technical review"],
  ];
  return (
    <div>
      <p className="cc-note">
        {t(
          locale,
          "Clasificación actual del lote. Puede incluir resultados anteriores reutilizados; no es un contador de créditos.",
          "Current batch classification. May include reused earlier results; this is not a credit counter.",
        )}
      </p>
      <dl className="cf-import-counts">
        {labels.map(([key, es, en]) => (
          <div key={key}>
            <dt>{t(locale, es, en)}</dt>
            <dd>
              {counts[key].toLocaleString(locale === "es" ? "es-CO" : "en-US")}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
function Verification({
  batch,
  locale,
  demo,
}: {
  batch: string;
  locale: Locale;
  demo: boolean;
}) {
  const [result, setResult] = useState<ImportVerificationCounts | null>(null),
    [error, setError] = useState(""),
    [revision, setRevision] = useState(0),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    if (demo) return;
    const abort = new AbortController();
    setLoading(true);
    setError("");
    setResult(null);
    void campaignRead<{ counts: unknown }>(
      importCampaignHref(batch),
      abort.signal,
    )
      .then((body) => {
        const counts = importVerificationCounts(body.counts);
        if (!abort.signal.aborted) setResult(counts);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError((e as Error).message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [batch, demo, revision]);
  if (demo)
    return (
      <p className="cc-note">
        {t(
          locale,
          "Demostración: no se consultan verificaciones reales.",
          "Demo: real verifications are not queried.",
        )}
      </p>
    );
  return (
    <div>
      {error ? (
        <p role="alert" className="pos-alert">
          {error}
        </p>
      ) : loading ? (
        <p role="status">
          {t(
            locale,
            "Consultando clasificación del lote…",
            "Loading batch classification…",
          )}
        </p>
      ) : result ? (
        <ImportVerificationSummary counts={result} locale={locale} />
      ) : null}
      <button
        type="button"
        className="pos-btn"
        disabled={loading}
        onClick={() => setRevision((n) => n + 1)}
      >
        {t(
          locale,
          error ? "Reintentar consulta" : "Actualizar clasificación",
          error ? "Retry query" : "Refresh classification",
        )}
      </button>
    </div>
  );
}
export function CampaignImportHistoryRow({
  batch,
  locale,
  demo,
  canReview,
}: {
  batch: ImportBatch;
  locale: Locale;
  demo: boolean;
  canReview: boolean;
}) {
  const [open, setOpen] = useState(false);
  const n = (v: number) =>
    v.toLocaleString(locale === "es" ? "es-CO" : "en-US");
  const completed = batch.status === "completed";
  const status = completed
    ? t(
        locale,
        batch.errors ? "Archivo revisado con errores" : "Archivo revisado",
        batch.errors ? "File reviewed with errors" : "File reviewed",
      )
    : batch.status === "failed"
      ? t(locale, "Procesamiento interrumpido", "Processing interrupted")
      : t(locale, "Revisando archivo", "Reviewing file");
  return (
    <article className="cf-import-history-row">
      <div className="cf-import-heading">
        <strong>{batch.name}</strong>
        <span>
          {n(batch.processed)}/{n(batch.total)}{" "}
          {t(locale, "filas revisadas", "rows reviewed")} · {status}
        </span>
      </div>
      <p className="cc-note">
        {n(batch.imported)} {t(locale, "leads nuevos", "new leads")} ·{" "}
        {n(batch.duplicates)}{" "}
        {t(locale, "duplicados o ya conocidos", "duplicates or already known")}{" "}
        ·{" "}
        <strong>
          {n(batch.errors)} {t(locale, "filas con errores", "rows with errors")}
        </strong>
      </p>
      {batch.errors > 0 && (
        <p className="cc-note">
          {t(
            locale,
            "Las filas con errores no se incorporaron. Revisa los correos faltantes o con formato inválido en el archivo.",
            "Rows with errors were not imported. Review missing or incorrectly formatted email addresses in the file.",
          )}
        </p>
      )}
      {canReview && (
        <details onToggle={(e) => setOpen(e.currentTarget.open)}>
          <summary>
            {t(
              locale,
              "Ver clasificación de los correos de este lote",
              "View this batch’s email classification",
            )}
          </summary>
          {open && (
            <Verification batch={batch.id} locale={locale} demo={demo} />
          )}
        </details>
      )}
    </article>
  );
}
