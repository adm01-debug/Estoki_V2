import { semLoteDeProva } from "@/lib/contagemDoLote";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export const relatorioService = {
  async getOcupacaoEstoque() {
    // F397: a contagem sai do PostgREST (count + head), nao da lista de linhas:
    // posicoes_estoque cresce com o armazem e antes vinha inteira so para somar.
    const [totalRes, ocupadosRes] = await Promise.all([
      supabase.from("posicoes_estoque").select("*", { count: "planned", head: true }),
      supabase
        .from("posicoes_estoque")
        .select("*", { count: "planned", head: true })
        .eq("status", "ocupado"),
    ]);
    if (totalRes.error) throw totalRes.error;
    if (ocupadosRes.error) throw ocupadosRes.error;
    const total = totalRes.count || 0;
    const ocupados = ocupadosRes.count || 0;
    return {
      total,
      ocupados,
      livres: total - ocupados,
      percentual: total > 0 ? (ocupados / total) * 100 : 0,
    };
  },

  async getRelatorioTriagem(inicio: string, fim: string) {
    const { linhas } = await buscarPaginado<Record<string, unknown>>(
      (de, ate) =>
        supabase
          .from("eventos_triagem")
          .select("*")
          .gte("created_at", inicio)
          .lte("created_at", fim)
          .order("id")
          .range(de, ate) as never
    );
    return linhas;
  },

  async getRelatorioEstoque() {
    return this.getOcupacaoEstoque();
  },

  async getRelatorioMovimentacao(inicio: string, fim: string) {
    const { linhas: data } = await buscarPaginado<{ tipo_evento: string }>(
      (de, ate) =>
        supabase
          .from("rastreamento_historico")
          .select("tipo_evento, lote:lotes(eh_teste)")
          .gte("created_at", inicio)
          .lte("created_at", fim)
          .order("id")
          .range(de, ate) as never
    );

    const grouped = semLoteDeProva(data || []).reduce(
      (acc: Record<string, number>, m: { tipo_evento: string }) => {
        acc[m.tipo_evento] = (acc[m.tipo_evento] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return Object.entries(grouped).map(([tipo, count]) => ({ tipo, count }));
  },

  async getProdutividadePorOperador(inicio: string, fim: string) {
    const { linhas: data } = await buscarPaginado<{ operador_id: string | null }>(
      (de, ate) =>
        supabase
          .from("eventos_triagem")
          .select("operador_id, lote:lotes(eh_teste)")
          .gte("created_at", inicio)
          .lte("created_at", fim)
          .order("id")
          .range(de, ate) as never
    );

    const grouped = semLoteDeProva(data || []).reduce(
      (acc: Record<string, number>, t: { operador_id: string | null }) => {
        if (t.operador_id) {
          acc[t.operador_id] = (acc[t.operador_id] || 0) + 1;
        }
        return acc;
      },
      {} as Record<string, number>
    );

    return Object.entries(grouped).map(([id, total]) => ({ operador_id: id, total }));
  },
};
