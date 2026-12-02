import { useEffect, type RefObject } from "react";
import { useLocation } from "react-router-dom";
import { analytics } from "@/config/analytics";
import { registrarRotaRecente } from "@/hooks/useRecentRoutes";
import { useRouteFocus } from "@/hooks/useRouteFocus";
import { rotuloDaRota } from "@/lib/rotuloRota";

/**
 * Efeitos colaterais de troca de rota do layout, num lugar só:
 * foco no conteúdo (U-086), pilha de rotas recentes (U-028) e `page_view` de
 * SPA (U-164, que antes dependia de um monkey-patch em `history.pushState`
 * nunca executado).
 *
 * A restauração de scroll (U-030/U-031) NÃO entra aqui: ela é montada uma vez
 * em `<RestauradorDeScroll />` (src/App.tsx), dentro do Router e fora do
 * layout. Os dois pontos de montagem juntos brigavam pelo scroll, e o do
 * App.tsx é o que cobre mais — vale também nas rotas públicas (login, 404),
 * que não passam pelo AppLayout.
 *
 * Devolve o rótulo da rota atual, usado no título do documento e no anúncio
 * para leitor de tela.
 */
export function useRouteSideEffects(
  mainRef: RefObject<HTMLElement | null>,
  titulo?: string,
  habilitado = true
): string {
  const { pathname } = useLocation();
  const rotulo = titulo || rotuloDaRota(pathname);

  useRouteFocus(mainRef, habilitado);

  useEffect(() => {
    if (!habilitado) return;
    if (rotulo) registrarRotaRecente({ path: pathname, label: rotulo });
    analytics.pageView(pathname, rotulo || undefined);
  }, [pathname, rotulo, habilitado]);

  return rotulo;
}
