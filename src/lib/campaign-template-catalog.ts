import type { EmailTemplate, CampaignAsset } from "./campaign-templates";
import { campaignRead } from "./campaign-read";
export interface CampaignTemplateCatalog {
  templates: EmailTemplate[];
  assets: CampaignAsset[];
}
export async function readCampaignTemplateCatalog(
  signal: AbortSignal,
  fetchImpl?: typeof fetch,
): Promise<CampaignTemplateCatalog> {
  const result = await campaignRead<CampaignTemplateCatalog>(
    "/api/campaign-templates",
    signal,
    { fetchImpl },
  );
  if (
    !result ||
    !Array.isArray(result.templates) ||
    !Array.isArray(result.assets)
  )
    throw new Error(
      "No se pudo cargar el catálogo de plantillas. / Could not load the template catalog.",
    );
  return result;
}
