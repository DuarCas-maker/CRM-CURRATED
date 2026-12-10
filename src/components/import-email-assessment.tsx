import type { Locale } from "@/lib/domain";
import type { ImportEmailAssessment as Assessment } from "@/lib/import-email-assessment";
import { t } from "./ui";
export function ImportEmailAssessment({
  assessment,
  column,
  locale,
}: {
  assessment?: Assessment | null;
  column: string;
  locale: Locale;
}) {
  if (!assessment || assessment.column !== column)
    return (
      <p className="muted">
        {t(
          locale,
          "La tabla muestra una muestra del archivo. Las filas sin correo o con formato inválido no se incorporan ni se envían a Bouncer.",
          "The table shows a file sample. Rows without an email or with invalid syntax are not imported or sent to Bouncer.",
        )}
      </p>
    );
  const n = (v: number) =>
    v.toLocaleString(locale === "es" ? "es-CO" : "en-US");
  return (
    <div className="info-banner" role="status" style={{ display: "block" }}>
      <strong>
        {t(
          locale,
          "Correos del archivo · revisión de formato",
          "File emails · syntax review",
        )}
      </strong>
      <p>
        {n(assessment.total)} {t(locale, "filas", "rows")} ·{" "}
        {n(assessment.uniqueEmails)}{" "}
        {t(
          locale,
          "correos únicos con formato válido",
          "unique emails with valid syntax",
        )}{" "}
        · {n(assessment.missing)} {t(locale, "sin correo", "missing email")} ·{" "}
        {n(assessment.invalid)}{" "}
        {t(locale, "con formato inválido", "invalid syntax")} ·{" "}
        {n(assessment.duplicateRows)}{" "}
        {t(locale, "repetidos en el archivo", "repeated within the file")}
      </p>
      <p>
        {t(
          locale,
          "Esto no es un resultado de Bouncer. Los correos ya conocidos se deduplican; solo los nuevos pendientes autorizados se verifican. Las filas sin correo o con formato inválido no se incorporan.",
          "This is not a Bouncer result. Known emails are deduplicated; only authorized new pending emails are verified. Rows without an email or with invalid syntax are not imported.",
        )}
      </p>
    </div>
  );
}
