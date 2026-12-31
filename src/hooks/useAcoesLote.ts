import { useState, useCallback } from "react";

/** Em lote so separar e etiquetar (#225 item 4). Excluir e cancelar em lote ficam fora. */
export type AcaoLoteId = "separar" | "etiquetar";

export interface AcaoLote<T extends string = string> {
  id: T;
  label: string;
  /** Rotulo do resultado (ex.: "separada(s)"). */
  resultado: string;
}

interface Opcoes<T extends string = AcaoLoteId> {
  executar: (id: string, acao: T) => Promise<unknown>;
  acoes?: AcaoLote<T>[];
}

interface Resumo {
  sucesso: number;
  falhas: number;
}

const ACOES_PADRAO: AcaoLote[] = [
  { id: "separar", label: "Separar em lote", resultado: "separada(s)" },
  { id: "etiquetar", label: "Etiquetar em lote", resultado: "etiquetada(s)" },
];

export function useAcoesLote<T extends string = AcaoLoteId>({
  executar,
  acoes = ACOES_PADRAO as unknown as AcaoLote<T>[],
}: Opcoes<T>) {
  const [selecionadas, setSelecionadas] = useState<string[]>([]);
  const [executando, setExecutando] = useState(false);
  const [resumo, setResumo] = useState<Resumo>({ sucesso: 0, falhas: 0 });
  const [ultimaFalha, setUltimaFalha] = useState<string | null>(null);

  const executarAcao = useCallback(
    async (acao: T) => {
      if (selecionadas.length === 0) return;
      setExecutando(true);
      let sucesso = 0;
      let falhas = 0;
      let erro: string | null = null;
      for (const id of selecionadas) {
        try {
          await executar(id, acao);
          sucesso += 1;
        } catch (e) {
          falhas += 1;
          erro = e instanceof Error ? e.message : String(e);
        }
      }
      setResumo({ sucesso, falhas });
      setUltimaFalha(erro);
      setExecutando(false);
    },
    [executar, selecionadas]
  );

  return {
    selecionadas,
    setSelecionadas,
    acoes,
    executar: executarAcao,
    executando,
    resumo,
    ultimaFalha,
  };
}
