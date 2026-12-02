import { useScrollRestoration } from "@/hooks/useScrollRestoration";

/**
 * U-031: ponto de montagem do useScrollRestoration dentro do Router.
 * Nao renderiza nada — existe para o hook ter onde rodar sem tocar no layout.
 */
export function RestauradorDeScroll() {
  useScrollRestoration();
  return null;
}
