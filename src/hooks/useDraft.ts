import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const PREFIXO = "estoki:rascunho:";
const DEBOUNCE_PADRAO = 800;

export interface RascunhoArmazenado<T> {
  dados: T;
  salvoEm: string;
  versao: number;
}

interface OpcoesDraft {
  /** Espera antes de gravar, para nao escrever no localStorage a cada tecla. */
  debounceMs?: number;
  /** Sobe quando o formato do formulario muda: rascunho de versao antiga e ignorado. */
  versao?: number;
}

export function chaveRascunho(chave: string): string {
  return `${PREFIXO}${chave}`;
}

/**
 * Le o rascunho de uma chave sem montar o hook. Serve para listas que so precisam saber se
 * existe rascunho local da linha (ex.: RecebimentoPage marcando "conferencia em andamento").
 */
export function lerRascunho<T>(chave: string, versao = 1): RascunhoArmazenado<T> | null {
  try {
    const bruto = window.localStorage.getItem(chaveRascunho(chave));
    if (!bruto) return null;
    const lido = JSON.parse(bruto) as RascunhoArmazenado<T>;
    if (!lido || typeof lido !== "object" || lido.versao !== versao) return null;
    return lido;
  } catch {
    // localStorage bloqueado (modo privado) ou JSON corrompido: trata como sem rascunho.
    return null;
  }
}

export function apagarRascunho(chave: string): void {
  try {
    window.localStorage.removeItem(chaveRascunho(chave));
  } catch {
    // Sem localStorage nao ha o que apagar.
  }
}

/**
 * Rascunho local de formulario longo, em `localStorage`, com debounce.
 *
 * Por que existe: triagem e conferencia mantem dezenas de `useState` so em memoria — trocar de
 * tela, perder a sessao ou dar F5 descartava tudo. O hook nao substitui o salvamento no banco:
 * preserva o preenchimento ate o submit, e `descartar()` roda quando o submit conclui.
 *
 * O rascunho recuperado no mount NAO e aplicado automaticamente: fica em `rascunhoSalvo` para a
 * tela oferecer "Retomar" ou "Comecar de novo" (etapa U-129). Aplicar sem perguntar sobrescreveria
 * o que o operador acabou de digitar.
 */
export function useDraft<T>(chave: string | null, dados: T, opcoes: OpcoesDraft = {}) {
  const { debounceMs = DEBOUNCE_PADRAO, versao = 1 } = opcoes;
  const [rascunhoSalvo, setRascunhoSalvo] = useState<RascunhoArmazenado<T> | null>(null);
  const [salvoEm, setSalvoEm] = useState<string | null>(null);
  const descartadoRef = useRef(false);

  // Le uma vez por chave: e o estado de "existe rascunho anterior desta tela".
  useEffect(() => {
    descartadoRef.current = false;
    setRascunhoSalvo(chave ? lerRascunho<T>(chave, versao) : null);
  }, [chave, versao]);

  const gravar = useCallback(
    (valor: T) => {
      if (!chave) return;
      const registro: RascunhoArmazenado<T> = {
        dados: valor,
        salvoEm: new Date().toISOString(),
        versao,
      };
      try {
        window.localStorage.setItem(chaveRascunho(chave), JSON.stringify(registro));
        setSalvoEm(registro.salvoEm);
      } catch {
        // Cota cheia ou armazenamento bloqueado: o formulario segue funcionando sem rascunho.
      }
    },
    [chave, versao]
  );

  useEffect(() => {
    if (!chave || descartadoRef.current) return;
    const timer = window.setTimeout(() => gravar(dados), debounceMs);
    return () => window.clearTimeout(timer);
  }, [chave, dados, debounceMs, gravar]);

  const descartar = useCallback(() => {
    descartadoRef.current = true;
    if (chave) apagarRascunho(chave);
    setRascunhoSalvo(null);
    setSalvoEm(null);
  }, [chave]);

  /** Marca o rascunho como ja tratado sem apagar o que esta armazenado. */
  const ignorarRascunho = useCallback(() => setRascunhoSalvo(null), []);

  const temRascunho = useMemo(() => rascunhoSalvo != null, [rascunhoSalvo]);

  return { rascunhoSalvo, temRascunho, salvoEm, gravar, descartar, ignorarRascunho };
}
