import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invokeFn } from "@/lib/edge/invoke";

/**
 * Painel da malha de eventos (inbox/outbox da integração entre sistemas).
 *
 * Tudo passa pela edge `eventos-painel` porque as tabelas da malha e a view
 * `evento_fila_saude` só têm GRANT para `service_role`
 * (`supabase/migrations/20261221090000_INTEG_promo_eventos.sql:470-500`): consulta
 * direta do cliente devolveria zero linha, e os RPCs de operação devolveriam 42501.
 */

export interface SaudeDestino {
  destino: string;
  ativo: boolean;
  pendentes: number;
  com_erro: number;
  mortos: number;
  sem_destino: number;
  idade_minutos: number;
}

export interface Destino {
  nome: string;
  url: string;
  tipos: string[];
  segredo_env: string;
  nome_chave: string;
  ativo: boolean;
  max_tentativas: number;
  criado_em: string;
}

export interface FalhaPublicacao {
  id: number;
  evento_id: string | null;
  tipo: string;
  chave_negocio: string | null;
  origem: string | null;
  motivo: string;
  criado_em: string;
}

export interface ErroEntrada {
  evento_id: string;
  tipo: string;
  erro: string;
  tentativas: number;
  primeiro_em: string;
  ultimo_em: string;
  resolvido_em: string | null;
}

export interface Resumo {
  saude: SaudeDestino[];
  destinos: Destino[];
  falhas_publicacao: FalhaPublicacao[];
  erros_entrada: ErroEntrada[];
  entradas: { total: number; pendentes: number };
}

export type StatusEntrega = "pendente" | "enviando" | "erro" | "entregue" | "morto";

export interface Saida {
  evento_id: string;
  destino: string;
  status: StatusEntrega;
  tentativas: number;
  proxima_tentativa_em: string;
  ultimo_erro: string | null;
  entregue_em: string | null;
  evento: {
    evento_id: string;
    tipo: string;
    versao: number;
    origem: string;
    ocorrido_em: string;
    chave_unica: string | null;
    ids: Record<string, unknown>;
  } | null;
}

export interface Entrada {
  evento_id: string;
  tipo: string;
  origem: string | null;
  ocorrido_em: string | null;
  recebido_em: string;
  processado_em: string | null;
  ids: Record<string, unknown>;
  erro: { erro: string; tentativas: number; ultimo_em: string; resolvido_em: string | null } | null;
}

interface Envelope<T> {
  success: boolean;
  data: T;
}

export interface FiltroSaidas {
  status?: StatusEntrega;
  destino?: string;
  tipo?: string;
}

export function useResumoEventos() {
  return useQuery({
    queryKey: ["malha-eventos", "resumo"],
    queryFn: async () => {
      const r = await invokeFn<{ action: string }, Envelope<Resumo>>("eventos-painel", {
        action: "resumo",
      });
      return r.data;
    },
    staleTime: 30_000,
  });
}

export function useSaidasEventos(filtro: FiltroSaidas) {
  return useQuery({
    queryKey: ["malha-eventos", "saidas", filtro],
    queryFn: async () => {
      const r = await invokeFn<Record<string, unknown>, Envelope<{ itens: Saida[] }>>(
        "eventos-painel",
        { action: "saidas", ...filtro }
      );
      return r.data.itens;
    },
  });
}

export function useEntradasEventos(pendentes: boolean) {
  return useQuery({
    queryKey: ["malha-eventos", "entradas", pendentes],
    queryFn: async () => {
      const r = await invokeFn<Record<string, unknown>, Envelope<{ itens: Entrada[] }>>(
        "eventos-painel",
        { action: "entradas", ...(pendentes ? { pendentes: true } : {}) }
      );
      return r.data.itens;
    },
  });
}

/** Devolve uma entrega morta/com erro para a fila (RPC `eventos_reenfileirar`). */
export function useReenfileirar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: { evento_id: string; destino?: string }) => {
      const r = await invokeFn<Record<string, unknown>, Envelope<{ afetados: number }>>(
        "eventos-painel",
        { action: "reenfileirar", ...p }
      );
      return r.data.afetados;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["malha-eventos"] }),
  });
}

/** Limpa `processado_em` e processa de novo (RPC `eventos_reprocessar_entrada` do kit, uma chamada). */
export function useReprocessarEntrada() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (evento_id: string) => {
      const r = await invokeFn<
        Record<string, unknown>,
        Envelope<{ liberado: boolean; processado: boolean }>
      >("eventos-painel", { action: "reprocessar_entrada", evento_id });
      return r.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["malha-eventos"] }),
  });
}

/** Reenvia para um destino tudo que foi entregue numa janela (RPC `eventos_reenviar_janela`). */
export function useReenviarJanela() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: { destino: string; de: string; ate: string }) => {
      const r = await invokeFn<Record<string, unknown>, Envelope<{ afetados: number }>>(
        "eventos-painel",
        { action: "reenviar_janela", ...p }
      );
      return r.data.afetados;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["malha-eventos"] }),
  });
}
