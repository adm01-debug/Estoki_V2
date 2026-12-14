/**
 * RB-100: regras da conclusao da triagem (quantidades, grupos de reprovacao, fila e
 * repescagem). O banco repete as mesmas travas em `concluir_triagem` e
 * `repescar_triagem` (migration 20261206235000); aqui elas existem para a tela avisar
 * antes de gravar.
 */
import { supabase } from "@/integrations/supabase/client";

/** Lista do Bitrix (SPA 2178) + os 5 que faltavam: rachadura, rasgado/perfurado,
 * modelo diferente, ziper e embalagem. Mesma lista do CHECK de `triagem_reprovacoes`. */
export const MOTIVOS_REPROVACAO = [
  "risco",
  "mancha",
  "amassado",
  "quebrado",
  "faltando_pecas",
  "cor_diferente",
  "tamanho_incorreto",
  "rachadura",
  "rasgado_perfurado",
  "modelo_diferente",
  "ziper",
  "embalagem",
  "outro",
] as const;
export type MotivoReprovacao = (typeof MOTIVOS_REPROVACAO)[number];

export const DESTINOS_REPROVACAO = ["troca", "conserto"] as const;
export type DestinoReprovacao = (typeof DESTINOS_REPROVACAO)[number];

/** Na ordem em que a fila e atendida. */
export const FILAS_TRIAGEM = ["urgente", "evento", "diaria", "programada"] as const;
export type FilaTriagem = (typeof FILAS_TRIAGEM)[number];

export const MAX_GRUPOS_REPROVACAO = 4;
export const MAX_REPESCAGENS = 4;

export interface GrupoReprovacao {
  quantidade: number;
  motivo: MotivoReprovacao;
  destino: DestinoReprovacao;
  foto_url?: string;
  observacao?: string;
}

export type ResultadoConclusao = "aprovado" | "aprovado_parcial" | "reprovado";

export interface DadosConclusao {
  aprovada: number;
  liberada: number;
  recebida?: number | null;
  grupos: GrupoReprovacao[];
}

/** Chave de i18n do erro (`triagemConclusao.erros.*`) e os valores da mensagem. */
export interface ErroConclusao {
  chave: string;
  valores?: Record<string, number>;
}

const inteiroNaoNegativo = (n: number) => Number.isInteger(n) && n >= 0;

export const somaReprovada = (grupos: GrupoReprovacao[]) =>
  grupos.reduce((total, grupo) => total + grupo.quantidade, 0);

export function derivarResultado(aprovada: number, reprovada: number): ResultadoConclusao {
  if (reprovada === 0) return "aprovado";
  if (aprovada === 0) return "reprovado";
  return "aprovado_parcial";
}

export function validarConclusao(dados: DadosConclusao): ErroConclusao | null {
  const { aprovada, liberada, recebida, grupos } = dados;
  if (grupos.length > MAX_GRUPOS_REPROVACAO)
    return { chave: "maxGrupos", valores: { max: MAX_GRUPOS_REPROVACAO } };
  if (!inteiroNaoNegativo(aprovada)) return { chave: "aprovadaInvalida" };
  const grupoInvalido = grupos.findIndex(
    (g) => !Number.isInteger(g.quantidade) || g.quantidade < 1
  );
  if (grupoInvalido >= 0)
    return { chave: "grupoSemQuantidade", valores: { grupo: grupoInvalido + 1 } };
  const reprovada = somaReprovada(grupos);
  if (aprovada + reprovada === 0) return { chave: "nadaInformado" };
  if (!inteiroNaoNegativo(liberada) || liberada > aprovada)
    return { chave: "liberadaAcimaAprovada", valores: { liberada, aprovada } };
  if (recebida != null && aprovada + reprovada > recebida)
    return { chave: "acimaRecebida", valores: { total: aprovada + reprovada, recebida } };
  return null;
}

/** Relatorio final: o que foi aprovado, reprovado (troca x conserto), liberado e o que
 * ainda nao foi triado. */
export function relatorioTriagem(dados: DadosConclusao) {
  const reprovada = somaReprovada(dados.grupos);
  const porDestino = (destino: DestinoReprovacao) =>
    somaReprovada(dados.grupos.filter((g) => g.destino === destino));
  return {
    aprovada: dados.aprovada,
    reprovada,
    liberada: dados.liberada,
    troca: porDestino("troca"),
    conserto: porDestino("conserto"),
    naoTriada:
      dados.recebida != null ? Math.max(0, dados.recebida - dados.aprovada - reprovada) : null,
    resultado: derivarResultado(dados.aprovada, reprovada),
  };
}

export function podeRepescar(triagem: {
  data_fim?: string | null;
  quantidade_reprovada?: number | null;
  repescagem?: number | null;
}): boolean {
  return (
    !!triagem.data_fim &&
    (triagem.quantidade_reprovada ?? 0) > 0 &&
    (triagem.repescagem ?? 0) < MAX_REPESCAGENS
  );
}

export const ordemFila = (fila?: string | null) => {
  const indice = FILAS_TRIAGEM.indexOf((fila ?? "programada") as FilaTriagem);
  return indice < 0 ? FILAS_TRIAGEM.length : indice;
};

export interface ParametrosConcluir extends DadosConclusao {
  triagemId: string;
  testeFuncionalOk?: boolean | null;
  testeFuncionalObs?: string;
  observacoes?: string;
  /** F724: mapa {item_id: boolean} do checklist tecnico. */
  checklist?: Record<string, boolean>;
  /** F724: criterios e selo da amostragem aplicada. */
  amostragem?: {
    tamanho: number;
    metodo: string;
    criterios: Record<string, number>;
    confirmada: boolean;
  } | null;
}

export interface RetornoConcluir {
  resultado: ResultadoConclusao;
  quantidade_aprovada: number;
  quantidade_reprovada: number;
  quantidade_liberada: number;
  /** Gancho do `triagem.ok` (RB-101 publica na outbox); nulo quando nada foi liberado. */
  evento: Record<string, unknown> | null;
}

// As funcoes novas ainda nao estao em `integrations/supabase/types.ts` (regerado na
// aplicacao da migration); o cast segue o padrao de `TenantContext.tsx:87`.
export async function concluirTriagem(p: ParametrosConcluir): Promise<RetornoConcluir> {
  const { data, error } = await supabase.rpc(
    "concluir_triagem" as never,
    {
      p_triagem_id: p.triagemId,
      p_quantidade_aprovada: p.aprovada,
      p_quantidade_liberada: p.liberada,
      p_quantidade_recebida: p.recebida ?? null,
      p_grupos: p.grupos,
      p_teste_funcional_ok: p.testeFuncionalOk ?? null,
      p_teste_funcional_obs: p.testeFuncionalObs ?? null,
      p_observacoes: p.observacoes ?? null,
      p_checklist: p.checklist ?? null,
      p_amostragem: p.amostragem ?? null,
    } as never
  );
  if (error) throw error;
  return data as unknown as RetornoConcluir;
}

/**
 * Etapas 193/208: grava o tempo do cronometro na triagem ja concluida.
 *
 * Best-effort de proposito: se a migration ainda nao estiver aplicada (funcao ausente) ou a
 * RLS nao alcancar a linha, o tempo simplesmente nao e registrado — a conclusao em si ja
 * aconteceu em `concluir_triagem` e nao pode falhar por causa de uma metrica.
 */
export async function registrarTempoTriagem(triagemId: string, segundos: number): Promise<number> {
  if (!Number.isFinite(segundos) || segundos < 0) return 0;
  const { data, error } = await supabase.rpc(
    "registrar_tempo_triagem" as never,
    { p_triagem_id: triagemId, p_segundos: Math.round(segundos) } as never
  );
  if (error) return 0;
  return typeof data === "number" ? data : 0;
}

export async function repescarTriagem(triagemId: string): Promise<string> {
  const { data, error } = await supabase.rpc(
    "repescar_triagem" as never,
    { p_triagem_id: triagemId } as never
  );
  if (error) throw error;
  return data as unknown as string;
}
