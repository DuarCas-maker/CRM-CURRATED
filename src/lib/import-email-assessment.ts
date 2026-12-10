import { normalizeEmail, validEmail } from "./domain";
export interface ImportEmailAssessment {
  column: string;
  total: number;
  missing: number;
  invalid: number;
  validRows: number;
  uniqueEmails: number;
  duplicateRows: number;
}
/** Presence and syntax only; never an external deliverability verification. */
export function assessImportEmails(
  rows: Record<string, string>[],
  column: string,
): ImportEmailAssessment | null {
  if (!column) return null;
  const emails = new Set<string>();
  let missing = 0,
    invalid = 0,
    validRows = 0;
  for (const row of rows) {
    const email = normalizeEmail(String(row[column] ?? ""));
    if (!email) missing++;
    else if (!validEmail(email)) invalid++;
    else {
      validRows++;
      emails.add(email);
    }
  }
  return {
    column,
    total: rows.length,
    missing,
    invalid,
    validRows,
    uniqueEmails: emails.size,
    duplicateRows: validRows - emails.size,
  };
}
