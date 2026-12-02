import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Restauracao de scroll por entrada de historico — uniao das duas
 * implementacoes que a onda de UX criou em paralelo (U-030 do lote A e U-031 do
 * lote E), cada uma com metade do problema resolvido:
 *
 * - do lote A fica a persistencia em `sessionStorage`: o `Map` em `useRef` do
 *   lote E morre com o recarregamento da aba, e a posicao junto;
 * - do lote E fica `history.scrollRestoration = "manual"`: essa e a causa raiz
 *   do bug. Com "auto" o navegador restaura ANTES do React montar a lista, cai
 *   num documento curto e a posicao se perde. O lote A nao tocava nisso;
 * - a gravacao fica no `pagehide` + na limpeza do efeito por `location.key`
 *   (jeito do lote A). O listener de `scroll` do lote E escrevia no storage a
 *   cada evento de rolagem, o que para `sessionStorage` e caro demais.
 *
 * Comportamento: `PUSH`/`REPLACE` (tela nova) comeca no topo; `POP`
 * (Voltar/Avancar) volta onde o operador estava.
 */

const PREFIXO = "scroll_pos:";

function ler(chave: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    const valor = sessionStorage.getItem(PREFIXO + chave);
    return valor === null ? null : Number(valor);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: number): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(PREFIXO + chave, String(valor));
  } catch {
    // Modo privado / storage cheio: restaurar scroll é conforto, não requisito.
  }
}

export function useScrollRestoration(habilitado = true): void {
  const location = useLocation();
  const tipoNavegacao = useNavigationType();

  // Desliga a restauracao do navegador enquanto o hook esta vivo e devolve o
  // modo anterior na limpeza.
  useEffect(() => {
    if (!habilitado) return;
    if (typeof window === "undefined" || !("scrollRestoration" in window.history)) return;
    const anterior = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = anterior;
    };
  }, [habilitado]);

  // Guarda a posicao da entrada atual: ao sair da aba (`pagehide`) e na limpeza
  // deste efeito, que roda antes de trocar de entrada de historico.
  useEffect(() => {
    if (!habilitado) return;
    const chave = location.key;
    const salvar = () => gravar(chave, window.scrollY);
    window.addEventListener("pagehide", salvar);
    return () => {
      salvar();
      window.removeEventListener("pagehide", salvar);
    };
  }, [location.key, habilitado]);

  useEffect(() => {
    if (!habilitado) return;
    const salvo = tipoNavegacao === "POP" ? ler(location.key) : null;
    window.scrollTo({ top: salvo ?? 0, left: 0, behavior: "auto" });
  }, [location.key, tipoNavegacao, habilitado]);
}
