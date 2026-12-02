import { useEffect, type RefObject } from "react";
import { useLocation } from "react-router-dom";
import { analytics } from "@/config/analytics";
import { registrarRotaRecente } from "@/hooks/useRecentRoutes";
import { useRouteFocus } from "@/hooks/useRouteFocus";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { rotuloDaRota } from "@/lib/rotuloRota";

/**
 * Efeitos colaterais de troca de rota do layout, num lugar só:
 * restauração de scroll (U-030), foco no conteúdo (U-086), pilha de rotas
 * recentes (U-028) e `page_view` de SPA (U-164, que antes dependia de um
 * monkey-patch em `history.pushState` nunca executado).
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

  useScrollRestoration(habilitado);
  useRouteFocus(mainRef, habilitado);

  useEffect(() => {
    if (!habilitado) return;
    if (rotulo) registrarRotaRecente({ path: pathname, label: rotulo });
    analytics.pageView(pathname, rotulo || undefined);
  }, [pathname, rotulo, habilitado]);

  return rotulo;
}
