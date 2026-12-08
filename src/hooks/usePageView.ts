import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "@/lib/analytics";
import { logger } from "@/utils/logger";

/** Envia um `page_view` ao GA4 a cada troca de rota. */
export function usePageView() {
  const location = useLocation();
  useEffect(() => {
    const path = `${location.pathname}${location.search}`;
    if (import.meta.env.DEV) logger.debug("Visualizacao de pagina", { path });
    trackPageView(path);
  }, [location.pathname, location.search]);
}
