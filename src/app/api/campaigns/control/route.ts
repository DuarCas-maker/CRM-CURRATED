import { checkOrigin, requireUser } from "@/lib/server/supabase";
import { readBounded } from "@/lib/server/body";
import { readRequestFetch } from "@/lib/server/read-request-fetch";
import { observePipelineRead } from "@/lib/server/pipeline-tasks-observation";
import {
  readControl,
  writeControl,
  controlError,
} from "@/lib/server/campaign-control";
export async function GET(request: Request) {
  try {
    return await observePipelineRead(
      async (fetchImpl) =>
        Response.json(
          await readControl(
            new URL(request.url),
            await requireUser({ fetchImpl }),
          ),
          { headers: { "Cache-Control": "no-store" } },
        ),
      readRequestFetch(request.signal),
      console.info,
      "pipeline_campaign_control_read",
    );
  } catch (e) {
    return controlError(e);
  }
}
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const ctx = await requireUser();
    if (
      request.headers.get("content-type")?.split(";")[0] !== "application/json"
    )
      return Response.json({ error: "JSON required" }, { status: 400 });
    return Response.json(
      await writeControl(
        JSON.parse((await readBounded(request, 400000)).toString("utf8")),
        ctx,
      ),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return controlError(e);
  }
}
