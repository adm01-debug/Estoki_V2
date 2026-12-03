import { useCallback, useEffect, useState } from "react";

/**
 * U-144: selecao de lista em `sessionStorage`, por chave de tela.
 *
 * Sem isso, abrir o detalhe de um item e voltar zerava a selecao em massa:
 * o operador perdia 20 marcacoes por um toque no "Voltar". Fica em sessao
 * (e nao em localStorage) porque selecao e trabalho em curso, nao preferencia.
 */
export function useSelecaoPersistida(
  chave: string
): [string[], (proxima: string[] | ((anterior: string[]) => string[])) => void] {
  const [selecionados, setSelecionados] = useState<string[]>(() => ler(chave));

  useEffect(() => {
    setSelecionados(ler(chave));
  }, [chave]);

  const atualizar = useCallback(
    (proxima: string[] | ((anterior: string[]) => string[])) => {
      setSelecionados((anterior) => {
        const valor = typeof proxima === "function" ? proxima(anterior) : proxima;
        gravar(chave, valor);
        return valor;
      });
    },
    [chave]
  );

  return [selecionados, atualizar];
}

function ler(chave: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const bruto = window.sessionStorage.getItem(chave);
    if (!bruto) return [];
    const valor: unknown = JSON.parse(bruto);
    return Array.isArray(valor) ? valor.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function gravar(chave: string, valor: string[]): void {
  if (typeof window === "undefined") return;
  try {
    if (valor.length === 0) window.sessionStorage.removeItem(chave);
    else window.sessionStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Modo privativo / cota cheia: a selecao segue so em memoria.
  }
}
