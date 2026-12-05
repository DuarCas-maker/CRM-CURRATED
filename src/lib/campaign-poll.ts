import { useEffect } from "react";

export function useCampaignPolling(
  loading: boolean,
  demo: boolean,
  refresh: () => void,
  intervalMs = 30000,
) {
  useEffect(() => {
    if (loading || demo) return;
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [loading, demo, refresh, intervalMs]);
}
