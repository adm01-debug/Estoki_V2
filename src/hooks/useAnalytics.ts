import { useCallback } from "react";

import { trackEvent as enviarEvento, trackPageView } from "@/lib/analytics";

/**
 * API de analytics para componentes. Delega tudo ao GA4 em `lib/analytics`;
 * antes montava `gtag("config", "GA_MEASUREMENT_ID")` com um id literal que
 * nunca existiu, entao nenhum evento chegava ao GA.
 */
export function useAnalytics() {
  const track = useCallback((event: string, data?: Record<string, unknown>) => {
    enviarEvento("app", event, typeof data?.label === "string" ? data.label : undefined);
  }, []);

  const page = useCallback((path: string) => trackPageView(path), []);

  const trackPage = useCallback(
    (data: { path: string }) => {
      track("page_view", data);
      page(data.path);
    },
    [track, page]
  );

  const trackEvent = useCallback(
    (data: { category: string; action: string; label?: string; value?: number }) => {
      enviarEvento(data.category, data.action, data.label, data.value);
    },
    []
  );

  return { track, page, trackPage, trackEvent };
}
