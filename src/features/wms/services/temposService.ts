import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export interface SetorTempo {
  setor: string;
  rotulo: string;
  limite_minutos: number;
  ordem: number;
  ativo: boolean;
  updated_at: string;
}

export interface SetorTempoHistorico {
  id: string;
  setor: string;
  limite_minutos_anterior: number | null;
  limite_minutos_novo: number;
  alterado_em: string;
}

/**
 * Tempos por setor. Hoje sao 4; o teto e a coordenacao nao criar setor em loop sem a tela paginar.
 */
const TETO_SETORES = 50;

export async function listarTemposSetor(): Promise<SetorTempo[]> {
  const { data, error } = await supabase
    .from("setores_tempos")
    .select("setor, rotulo, limite_minutos, ordem, ativo, updated_at")
    .order("ordem")
    .limit(TETO_SETORES);
  if (error) throw error;
  return (data ?? []) as SetorTempo[];
}

export async function atualizarTempoSetor(setor: string, limiteMinutos: number): Promise<void> {
  if (!Number.isFinite(limiteMinutos) || limiteMinutos <= 0) {
    throw new Error("O tempo tem de ser maior que zero minutos.");
  }
  // RLS barrando supervisor de outro tenant devolve "sucesso com 0 linhas": sem o select, a tela
  // diria "tempo atualizado" sem ter atualizado nada.
  const resultado = await supabase
    .from("setores_tempos")
    .update({ limite_minutos: Math.round(limiteMinutos) })
    .eq("setor", setor)
    .select("setor");
  exigirLinhaAfetada(resultado, "alterar o tempo do setor");
}

export async function listarHistoricoTempos(limite = 50): Promise<SetorTempoHistorico[]> {
  const { data, error } = await supabase
    .from("setores_tempos_historico")
    .select("id, setor, limite_minutos_anterior, limite_minutos_novo, alterado_em")
    .order("alterado_em", { ascending: false })
    .limit(limite);
  if (error) throw error;
  return (data ?? []) as SetorTempoHistorico[];
}

/** "4 h", "8 h", "30 dias" - o jeito que a regra R160 fala. */
export function minutosEmTexto(minutos: number): string {
  if (minutos >= 1440 && minutos % 1440 === 0) {
    const dias = minutos / 1440;
    return `${dias} ${dias === 1 ? "dia" : "dias"}`;
  }
  if (minutos >= 60 && minutos % 60 === 0) return `${minutos / 60} h`;
  return `${minutos} min`;
}
