import { semLoteDeProva } from "@/lib/contagemDoLote";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type EtapaFluxo =
  "entrada" | "triagem" | "armazenagem" | "separacao" | "expedicao" | "entrega";

export const ETAPAS_FLUXO: EtapaFluxo[] = [
  "entrada",
  "triagem",
  "armazenagem",
  "separacao",
  "expedicao",
  "entrega",
];

// Agrupa o enum tipo_evento_rastreamento nas etapas do painel. Gravação e manuseio não
// têm evento nem tabela no banco, então não entram (mostrar número delas seria inventado).
const ETAPA_POR_EVENTO: Record<string, EtapaFluxo> = {
  recebimento_nf: "entrada",
  conferencia: "entrada",
  triagem_inicio: "triagem",
  triagem_fim: "triagem",
  armazenamento: "armazenagem",
  reserva: "separacao",
  separacao: "separacao",
  conferencia_expedicao: "expedicao",
  carregamento: "expedicao",
  saida_transporte: "expedicao",
  entrega: "entrega",
};

export interface ResumoEtapa {
  etapa: EtapaFluxo;
  quantidade: number;
  ultimo: string | null;
}

interface EventoHoje {
  tipo_evento: string;
  created_at: string;
}

export const LIMITE_EVENTOS_HOJE = 500;

export function resumirFluxo(eventos: EventoHoje[]): ResumoEtapa[] {
  const mapa = new Map<EtapaFluxo, ResumoEtapa>(
    ETAPAS_FLUXO.map((etapa) => [etapa, { etapa, quantidade: 0, ultimo: null }])
  );
  for (const ev of eventos) {
    const etapa = ETAPA_POR_EVENTO[ev.tipo_evento];
    if (!etapa) continue;
    const resumo = mapa.get(etapa)!;
    resumo.quantidade += 1;
    if (!resumo.ultimo || ev.created_at > resumo.ultimo) resumo.ultimo = ev.created_at;
  }
  return ETAPAS_FLUXO.map((etapa) => mapa.get(etapa)!);
}

function inicioDeHoje(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function useFluxoHoje() {
  return useQuery({
    queryKey: ["rastreabilidade", "fluxo-hoje"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rastreamento_historico")
        .select("tipo_evento, created_at, lote:lotes(eh_teste)")
        .gte("created_at", inicioDeHoje())
        .order("created_at", { ascending: false })
        .limit(LIMITE_EVENTOS_HOJE);
      if (error) throw error;
      const eventos = semLoteDeProva(data ?? []) as EventoHoje[];
      return {
        etapas: resumirFluxo(eventos),
        total: eventos.length,
        truncado: (data ?? []).length >= LIMITE_EVENTOS_HOJE,
      };
    },
    staleTime: 1000 * 60,
  });
}
