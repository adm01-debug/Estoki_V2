import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { semLoteDeProva } from "@/lib/contagemDoLote";
import { Ciclo, TipoCiclo, StatusCiclo, Contagem, StatusContagem } from "./types";

export const mapCiclo = (data: any): Ciclo => ({
  id: data.id,
  nome: data.nome,
  descricao: data.descricao || undefined,
  tipo: data.tipo as TipoCiclo,
  status: data.status as StatusCiclo,
  data_agendada: data.data_agendada,
  data_inicio: data.data_inicio || undefined,
  data_fim: data.data_fim || undefined,
  total_posicoes: data.total_posicoes || 0,
  posicoes_contadas: data.posicoes_contadas || 0,
  divergencias_encontradas: data.divergencias_encontradas || 0,
  acuracidade: data.acuracidade ?? undefined,
  zona_alvo: data.zona_alvo || undefined,
  porta_palete_alvo: data.porta_palete_alvo || undefined,
  responsavel_id: data.responsavel_id || undefined,
  responsavel_nome: data.profiles?.nome || undefined,
  observacoes: data.observacoes || undefined,
  created_at: data.created_at,
  updated_at: data.updated_at,
});

export const mapContagem = (c: any): Contagem => ({
  id: c.id,
  ciclo_id: c.ciclo_id,
  posicao_id: c.posicao_id,
  posicao_codigo: c.posicao?.codigo || undefined,
  produto_id: c.produto_id || undefined,
  produto_nome: c.produto?.nome || undefined,
  produto_sku: c.produto?.sku || undefined,
  lote_id: c.lote_id || undefined,
  numero_lote: c.lote?.numero_lote || undefined,
  quantidade_sistema: c.quantidade_sistema,
  quantidade_contada: c.quantidade_contada ?? undefined,
  quantidade_recontada: c.quantidade_recontada ?? undefined,
  status: c.status as StatusContagem,
  recontagem_necessaria: c.recontagem_necessaria || false,
  ajuste_realizado: c.ajuste_realizado === true,
  contado_por: c.contado_por || undefined,
  recontado_por: c.recontado_por || undefined,
  ajustado_por: c.ajustado_por || undefined,
  data_contagem: c.data_contagem || undefined,
  data_recontagem: c.data_recontagem || undefined,
  data_ajuste: c.data_ajuste || undefined,
  justificativa_ajuste: c.justificativa_ajuste || undefined,
  observacoes: c.observacoes || undefined,
});

/**
 * Posicoes que o ciclo precisa cobrir: o escopo (zona / porta-palete) quando informado, senao
 * todas as posicoes ativas. Sem isso o denominador era a propria amostra ja contada, e o ciclo
 * nascia 100% concluido na primeira contagem.
 */
export const contarEscopoCiclo = async (ciclo: {
  zona_alvo?: string | null;
  porta_palete_alvo?: string | null;
}): Promise<number> => {
  let consulta = supabase
    .from("posicoes_estoque")
    .select("id", { count: "exact", head: true })
    // Posicao bloqueada nao pode ser contada por ninguem; entrar no denominador transformaria
    // o ciclo em "nunca chega a 100%".
    .neq("status", "bloqueado");
  if (ciclo.zona_alvo) consulta = consulta.eq("zona", ciclo.zona_alvo);
  if (ciclo.porta_palete_alvo) consulta = consulta.eq("porta_palete", ciclo.porta_palete_alvo);

  const { count, error } = await consulta;
  if (error) throw error;
  return count ?? 0;
};

export const updateCicloProgress = async (cicloId: string): Promise<void> => {
  try {
    // F460: `total` era `contagens.length` — o progresso media a amostra contra ela mesma. O
    // denominador e o que o ciclo guarda: o escopo na criacao e, ao iniciar, as contagens geradas.
    // Curva e amostragem nao cobrem todos os enderecos: recalcular pelo escopo inflaria o total.
    const { data: ciclo, error } = await supabase
      .from("inventario_ciclos")
      .select("total_posicoes")
      .eq("id", cicloId)
      .maybeSingle();
    if (error) throw error;

    const { linhas: contagens } = await buscarPaginado<{
      status: string;
      recontagem_necessaria: boolean | null;
    }>((de, ate) =>
      supabase
        .from("inventario_contagens")
        .select("status, recontagem_necessaria, lote:lotes(eh_teste)")
        .eq("ciclo_id", cicloId)
        .order("id")
        .range(de, ate)
    );

    const total = Math.max(ciclo?.total_posicoes ?? 0, contagens.length);
    const contados = contagens.filter((c) => c.status !== "pendente").length;
    // E314: lote de prova conta no progresso (e fila de trabalho), nunca em divergencia/acuracidade.
    const reais = semLoteDeProva(contagens);
    const avaliadas = reais.filter((c) => c.status !== "pendente").length;
    const divergentes = reais.filter((c) => c.recontagem_necessaria).length;
    // So contagem de prova: `null` (sem avaliacao), para o ciclo nao entrar na media como 0%.
    const acuracidade = avaliadas > 0 ? ((avaliadas - divergentes) / avaliadas) * 100 : null;

    const resultado = await supabase
      .from("inventario_ciclos")
      .update({
        total_posicoes: total,
        posicoes_contadas: contados,
        divergencias_encontradas: divergentes,
        acuracidade: acuracidade === null ? null : Math.round(acuracidade * 100) / 100,
      })
      .eq("id", cicloId)
      .select("id");
    exigirLinhaAfetada(resultado, "atualizar o progresso do ciclo");
  } catch (err) {
    if (import.meta.env.DEV) console.error("Erro ao atualizar progresso:", err);
  }
};
