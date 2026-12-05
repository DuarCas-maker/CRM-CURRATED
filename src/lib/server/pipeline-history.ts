import type { SupabaseClient } from "@supabase/supabase-js";
import { checkDb, HttpError } from "./supabase";
export const isPipelineHistory = (table: string) =>
  [
    "messages",
    "documents",
    "case_events",
    "gmail_archive_messages",
    "mail_archive_visible",
    "opportunity_workspace",
    "lead_workspace",
  ].includes(table);
/** Never infer completion from a short REST page; follow ID until an empty page. */
export async function readHistoryPages<T extends { id: string }>(
  read: (after?: string) => Promise<T[]>,
  maximumRows = 100000,
): Promise<T[]> {
  const rows: T[] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await read(cursor);
    if (!page.length) return rows;
    if (page.length > 1000 || rows.length + page.length > maximumRows)
      throw new HttpError(
        503,
        "El historial supera el límite / History exceeds the limit",
      );
    for (const row of page) {
      if (
        !row ||
        typeof row.id !== "string" ||
        !row.id ||
        (cursor !== undefined && row.id <= cursor)
      )
        throw new HttpError(
          503,
          "El catálogo cambió durante la lectura / Catalog changed during the read",
        );
      cursor = row.id;
      rows.push(row);
    }
  }
}
export function readPipelineHistory<T>(
  db: SupabaseClient,
  table: string,
  columns: string,
  operation: string,
  options: {
    ids?: string[];
    key: string;
    sentOnly?: boolean;
    since?: string;
    pageSize?: number;
    activeOnly?: boolean;
  },
): Promise<T[]> {
  return readHistoryPages<T & { id: string }>(async (after) => {
    let q = db.from(table).select(columns).order("id");
    if (options.ids) q = q.in(options.key, options.ids);
    if (options.activeOnly) q = q.is("archived_at", null);
    if (options.sentOnly)
      q = q.eq("direction", "outbound").eq("status", "sent");
    if (options.since) q = q.gte("sent_at", options.since);
    if (after) q = q.gt("id", after);
    const result = await q.range(0, (options.pageSize || 500) - 1);
    return (checkDb(result, operation) || []) as unknown as (T & {
      id: string;
    })[];
  });
}
