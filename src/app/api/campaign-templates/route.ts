import { requireCrmExtensions } from "@/lib/server/crm-readiness";
import { z } from "zod";
import { campaignTemplateSchema } from "@/lib/campaign-templates";
import { automaticSignatureTemplate } from "@/lib/campaign-sequence";
import {
  requireUser,
  checkOrigin,
  HttpError,
  jsonError,
  checkDb,
} from "@/lib/server/supabase";
import { readBounded } from "@/lib/server/body";
import { readRequestFetch } from "@/lib/server/read-request-fetch";
export async function GET(request: Request) {
  try {
    const { db, profile } = await requireUser({ fetchImpl: readRequestFetch(AbortSignal.any([request.signal, AbortSignal.timeout(20000)])) });
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      if (!["superadmin", "seller_admin"].includes(profile.role)) throw new HttpError(403,"Campaign administrator required");
      async function read(table: string, columns: string) {
        const rows = [];
        for (let start=0;;start+=1000) {
          const page = checkDb(await db.from(table).select(columns).order("id").range(start,start+999)) || [];
          rows.push(...page);
          if (page.length < 1000) return rows;
        }
      }
      const [templates, assets] = await Promise.all([
        read("email_templates", "id,name,subject,body,steps,asset_ids,body_format,funding_model,version,archived_at,updated_at"),
        read("campaign_assets", "id,name,mime_type,size,content_hash,storage_path,created_at"),
      ]);
      return Response.json({templates,assets},{headers:{"Cache-Control":"private, no-store"}});
    }
    return Response.json(
      checkDb(
        await db
          .from("email_template_versions")
          .select("*")
          .eq("template_id", z.uuid().parse(id))
          .order("version", { ascending: false })
          .limit(100),
      ),
      {headers:{"Cache-Control":"private, no-store"}},
    );
  } catch (e) {
    const response = jsonError(e);
    response.headers.set("Cache-Control","private, no-store");
    return response;
  }
}
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const { db, profile } = await requireUser();
    await requireCrmExtensions(db);
    if (!["superadmin", "seller_admin"].includes(profile.role))
      throw new HttpError(403, "Administrator required");
    const body = JSON.parse(
      (await readBounded(request, 450000)).toString("utf8"),
    );
    const requestKey = z.uuid().parse(body.request_key);
    const p = campaignTemplateSchema.parse(
      automaticSignatureTemplate(campaignTemplateSchema.parse(body)),
    );
    const r = await db.rpc("save_campaign_template", {
      p,
      request_key: requestKey,
    });
    if (r.error)
      throw new HttpError(
        409,
        r.error.message.includes("Template changed")
          ? "La plantilla cambió. Recarga antes de guardar. / Reload the template."
          : "No se pudo guardar la plantilla. / Template could not be saved.",
      );
    return Response.json({ id: r.data });
  } catch (e) {
    if (e instanceof z.ZodError)
      return Response.json(
        { error: e.issues[0]?.message || "Invalid template" },
        { status: 400 },
      );
    return jsonError(e);
  }
}
