"use client";
import { useEffect, useState } from "react";
import type { Locale, Workspace } from "@/lib/domain";
import {
  readCampaignTemplateCatalog,
  type CampaignTemplateCatalog,
} from "@/lib/campaign-template-catalog";
import { t } from "../ui";
export function useCampaignTemplateCatalog(data: Workspace) {
  const owner = `${data.profile.id}:${data.profile.role}`;
  const enabled =
    !data.demo && ["superadmin", "seller_admin"].includes(data.profile.role);
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{
    owner: string;
    status: "loading" | "ready" | "error";
    catalog?: CampaignTemplateCatalog;
    error?: string;
  }>({ owner, status: "loading" });
  useEffect(() => {
    if (!enabled) return;
    const abort = new AbortController();
    setState({ owner, status: "loading" });
    void readCampaignTemplateCatalog(abort.signal)
      .then((catalog) => {
        if (!abort.signal.aborted)
          setState({ owner, status: "ready", catalog });
      })
      .catch((error) => {
        if (!abort.signal.aborted)
          setState({ owner, status: "error", error: (error as Error).message });
      });
    return () => abort.abort();
  }, [enabled, owner, revision]);
  const current = enabled && state.owner === owner ? state : undefined;
  const catalog = enabled
    ? current?.catalog
    : {
        templates: data.email_templates || [],
        assets: data.campaign_assets || [],
      };
  return {
    catalog,
    ready: !enabled || current?.status === "ready",
    error: current?.error,
    reload: () => setRevision((n) => n + 1),
  };
}
export function CampaignCatalogStatus({
  ready,
  error,
  empty,
  retry,
  locale,
}: {
  ready: boolean;
  error?: string;
  empty: boolean;
  retry: () => void;
  locale: Locale;
}) {
  if (error)
    return (
      <p role="alert" className="pos-alert">
        {error}{" "}
        <button type="button" className="pos-btn" onClick={retry}>
          {t(locale, "Reintentar plantillas", "Retry templates")}
        </button>
      </p>
    );
  if (!ready)
    return (
      <p role="status" className="cc-note">
        {t(
          locale,
          "Cargando plantillas de campaña…",
          "Loading campaign templates…",
        )}
      </p>
    );
  if (empty)
    return (
      <p role="status" className="cc-note">
        {t(
          locale,
          "No hay plantillas activas. Abre Campañas y resultados → Plantillas para crear o revisar una.",
          "No active templates. Open Campaigns and results → Templates to create or review one.",
        )}
      </p>
    );
  return null;
}
