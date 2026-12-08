import { usePageView } from "@/hooks/usePageView";

/**
 * Ponto de montagem do page view do GA4 dentro do Router (V35).
 * Nao renderiza nada, igual ao RestauradorDeScroll: o hook precisa do contexto
 * de rota e o App nao pode ter logica de analytics no corpo.
 */
export function PageViewTracker() {
  usePageView();
  return null;
}
