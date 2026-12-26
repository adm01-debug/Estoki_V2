import { useCallback } from "react";
import { trackEvent as enviarEvento } from "@/lib/analytics";
import { logger } from "@/utils/logger";

/** Atalhos de tracking: delegam ao GA4 em `lib/analytics` (antes so logavam em DEV). */
export function useTracking() {
  const trackEvent = useCallback(
    (category: string, action: string, label?: string, value?: number) => {
      if (import.meta.env.DEV)
        logger.debug("Evento de tracking", { category, action, label, value });
      enviarEvento(category, action, label, value);
    },
    []
  );

  const trackClick = useCallback(
    (elementId: string) => trackEvent("click", elementId),
    [trackEvent]
  );
  const trackError = useCallback(
    (error: Error) => trackEvent("error", error.message),
    [trackEvent]
  );

  return { trackEvent, trackClick, trackError };
}
