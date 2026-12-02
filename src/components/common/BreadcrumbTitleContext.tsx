import { useEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

/**
 * Titulo publicado pela tela para o seu proprio crumb.
 *
 * O breadcrumb resolve o rotulo por um mapa de rotas estaticas; em rota de
 * detalhe (`/recebimento/conferencia/:id`) o segmento e um UUID e o crumb caia
 * no literal "Detalhes" — o operador nao sabe qual nota ou qual triagem esta
 * aberta. A tela de detalhe publica aqui o titulo real (numero da nota, codigo
 * da triagem) e o breadcrumb passa a mostra-lo.
 *
 * E uma store de modulo com `useSyncExternalStore`, nao um Provider: o
 * breadcrumb e a tela ficam em ramos irmaos da arvore (o layout monta o
 * breadcrumb acima do `<Outlet />`), entao um Provider teria de nascer no
 * `AppLayout` e re-renderizar a arvore inteira a cada titulo publicado.
 */
type MapaDeTitulos = Readonly<Record<string, string>>;

let titulos: MapaDeTitulos = {};
const ouvintes = new Set<() => void>();

function emitir() {
  for (const ouvinte of ouvintes) ouvinte();
}

function subscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

function obterSnapshot(): MapaDeTitulos {
  return titulos;
}

/** Publica o titulo do crumb de `pathname`. */
export function definirTituloCrumb(pathname: string, titulo: string): void {
  if (titulos[pathname] === titulo) return;
  titulos = { ...titulos, [pathname]: titulo };
  emitir();
}

/** Remove o titulo publicado para `pathname`. */
export function limparTituloCrumb(pathname: string): void {
  if (!(pathname in titulos)) return;
  const copia = { ...titulos };
  delete copia[pathname];
  titulos = copia;
  emitir();
}

/**
 * Publica o titulo da rota atual enquanto a tela estiver montada.
 * `titulo` vazio/nulo (dado ainda carregando) nao publica nada.
 */
export function useRegistrarTituloCrumb(titulo: string | null | undefined): void {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!titulo) return;
    definirTituloCrumb(pathname, titulo);
    return () => limparTituloCrumb(pathname);
  }, [pathname, titulo]);
}

/** Mapa de titulos publicados, reativo. */
export function useTitulosDeCrumb(): MapaDeTitulos {
  return useSyncExternalStore(subscrever, obterSnapshot, obterSnapshot);
}

/** Titulo publicado para um caminho especifico, se houver. */
export function useTituloCrumb(pathname: string): string | undefined {
  return useTitulosDeCrumb()[pathname];
}
