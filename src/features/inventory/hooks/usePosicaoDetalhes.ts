import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import type { PosicaoEstoque } from "@/types/inventory";
import type {
  EstoquePosicaoDetalhes,
  ProdutoDetalhes,
  LoteDetalhes,
} from "../components/posicao-detalhes/types";

type LinhaEstoque = {
  id: string;
  quantidade: number | null;
  data_entrada: string | null;
  produtos: unknown;
  lotes: unknown;
};

export function usePosicaoDetalhes(position: PosicaoEstoque | null) {
  const [detalhes, setDetalhes] = useState<EstoquePosicaoDetalhes | null>(null);
  const [erroDetalhes, setErroDetalhes] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    async function fetchDetalhes() {
      setErroDetalhes(null);
      if (!position || position.status !== "ocupado") {
        setDetalhes(null);
        return;
      }
      setLoading(true);
      try {
        // Sem `.single()`: uma posição pode guardar mais de um lote/produto, e o `.single()`
        // estourava com 406 nesse caso. Soma a quantidade de todas as linhas e mostra o
        // primeiro produto/lote — antes a falha era engolida e o diálogo ficava vazio.
        // Paginado, nao `.limit(500)`: `quantidade` abaixo e a SOMA das linhas da posicao, entao
        // um subconjunto arbitrario mostraria saldo menor que o real.
        const { linhas: linhasBrutas } = await buscarPaginado<LinhaEstoque>((de, ate) =>
          supabase
            .from("estoque_posicao")
            .select(
              `
            id,
            quantidade,
            data_entrada,
            produtos (id, sku, nome, descricao, unidade, curva_abc, peso_unitario, fornecedor_principal),
            lotes (id, numero_lote, quantidade_inicial, quantidade_atual, data_recebimento, data_validade, data_fabricacao, fornecedor, nf_entrada, pedido_compra, status)
          `
            )
            .eq("posicao_id", position.id)
            .order("id")
            .range(de, ate)
        );

        const linhas = linhasBrutas as unknown as LinhaEstoque[];
        if (linhas.length > 0) {
          const primeira = linhas[0];
          setDetalhes({
            id: primeira.id,
            quantidade: linhas.reduce((total, l) => total + Number(l.quantidade ?? 0), 0),
            data_entrada: primeira.data_entrada,
            produto: primeira.produtos as ProdutoDetalhes,
            lote: (primeira.lotes as LoteDetalhes | null) ?? undefined,
          });
        } else {
          setDetalhes(null);
        }
      } catch (err) {
        logger.error("Erro ao buscar detalhes da posição", err, { posicao: position.id });
        setDetalhes(null);
        setErroDetalhes("Não foi possível carregar o estoque desta posição.");
      } finally {
        setLoading(false);
      }
    }
    fetchDetalhes();
  }, [position]);

  useEffect(() => {
    async function fetchHistory() {
      if (!position) return;
      setLoadingHistory(true);
      try {
        const { data, error } = await supabase
          .from("posicao_status_log")
          .select(`*, profiles:operador_id(nome)`)
          .eq("posicao_id", position.id)
          .order("created_at", { ascending: false })
          .limit(5);

        if (error) throw error;
        setHistory(data || []);
      } catch (err) {
        logger.error("Erro ao buscar histórico da posição", err, { posicao: position.id });
      } finally {
        setLoadingHistory(false);
      }
    }
    fetchHistory();
  }, [position]);

  return { detalhes, erroDetalhes, loading, history, loadingHistory };
}
