import { useEffect, useRef, type RefObject } from "react";
import { useLocation } from "react-router-dom";

/**
 * Move o foco para o container informado a cada troca de rota (U-086), para
 * quem navega por teclado/leitor de tela não recomeçar do topo do documento.
 * Não roda no primeiro render: ali o foco ainda pertence ao skip link.
 */
export function useRouteFocus(ref: RefObject<HTMLElement | null>, habilitado = true): void {
  const { pathname } = useLocation();
  const primeiroRender = useRef(true);

  useEffect(() => {
    if (!habilitado) return;
    if (primeiroRender.current) {
      primeiroRender.current = false;
      return;
    }
    ref.current?.focus({ preventScroll: true });
  }, [pathname, ref, habilitado]);
}
