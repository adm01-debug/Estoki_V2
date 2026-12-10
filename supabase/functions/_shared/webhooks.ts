/**
 * Autenticação de webhook: assinatura HMAC-SHA256, comparação em tempo constante e anti-replay.
 *
 * Por que este arquivo existe (etapa E-029 do docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md).
 * `webhook-handler/index.ts:32-38` autenticava assim:
 *
 *     const webhookSecret = Deno.env.get("WEBHOOK_SECRET");
 *     const providedSecret = req.headers.get("x-webhook-secret");
 *     if (webhookSecret && providedSecret !== webhookSecret) { ...401... }
 *
 * Dois defeitos no mesmo `if`:
 *
 * 1. FALHA ABERTA. Sem `WEBHOOK_SECRET` no ambiente, `webhookSecret` é `undefined`, a condição
 *    curto-circuita e NÃO HÁ AUTENTICAÇÃO NENHUMA. O estado que deveria ser o mais seguro
 *    (segredo não configurado) é o que libera tudo.
 * 2. COMPARAÇÃO NÃO CONSTANTE. `!==` em string sai no primeiro byte diferente, o que vaza o
 *    segredo por tempo de resposta, caractere a caractere.
 *
 * Além disso, segredo em header estático não tem anti-replay: quem capturar uma requisição a
 * reenvia para sempre. Assinatura sobre `timestamp + corpo`, com janela, resolve isso.
 *
 * REGRA DESTA CAMADA: o caminho sem segredo configurado RECUSA. `exigirSegredo` lança, e o
 * chamador devolve 503 — nunca 200.
 */

import { timingSafeEqual } from "https://deno.land/std@0.224.0/crypto/timing_safe_equal.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { CODIGOS, erro } from "./envelope.ts";

/** Nome do header com a assinatura. Default do projeto; cada webhook pode trocar. */
export const HEADER_ASSINATURA = "x-webhook-signature";
/** Header com o unix timestamp (segundos) que entra na assinatura. */
export const HEADER_TIMESTAMP = "x-webhook-timestamp";
/** Janela anti-replay. 5 min cobre atraso de rede e relógio torto sem deixar replay eterno. */
export const TOLERANCIA_SEGUNDOS = 300;

/** O ambiente não tem o segredo. Quem captura devolve 503: NUNCA segue sem autenticar. */
export class SegredoAusente extends Error {
  constructor(readonly nomeEnv: string) {
    super(`${nomeEnv} não está configurada no ambiente da função`);
    this.name = "SegredoAusente";
  }
}

/**
 * Lê o segredo do ambiente ou LANÇA. É o oposto do `if (webhookSecret && ...)`: aqui a ausência
 * do segredo é um erro, não uma liberação. Espaço em branco conta como ausente — `supabase
 * secrets set X=""` não deve virar "autenticação desligada".
 */
export function exigirSegredo(nomeEnv: string): string {
  const valor = Deno.env.get(nomeEnv);
  if (!valor || valor.trim() === "") throw new SegredoAusente(nomeEnv);
  return valor;
}

/** 503 para segredo ausente. Mensagem sem o nome do valor, só o da variável. */
export function semSegredoConfigurado(req: Request, erroSegredo: SegredoAusente): Response {
  console.error(`[webhooks] ${erroSegredo.message}`);
  return erro(req, 503, CODIGOS.DEPENDENCY_ERROR, "Webhook não configurado neste ambiente", {
    variavel_ausente: erroSegredo.nomeEnv,
  });
}

const enc = new TextEncoder();

/**
 * Compara em tempo constante. Usa `timingSafeEqual` da std do Deno em vez de implementação
 * própria. Comprimento diferente devolve false de imediato: para HMAC-SHA256 em hex o
 * comprimento é sempre 64, então isso não vaza nada sobre o segredo.
 */
export function comparacaoConstante(a: string, b: string): boolean {
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  if (ba.byteLength !== bb.byteLength) return false;
  return timingSafeEqual(ba, bb);
}

/** HMAC-SHA256 em hex minúsculo de `mensagem` com `segredo`. */
export async function assinarHmacSha256(mensagem: string, segredo: string): Promise<string> {
  const chave = await crypto.subtle.importKey(
    "raw",
    enc.encode(segredo),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", chave, enc.encode(mensagem)));
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** O que a assinatura cobre: `<timestamp>.<corpo bruto>`. O timestamp dentro da assinatura é o
 *  que impede replay — reenviar a requisição antiga mantém o timestamp antigo, que expira. */
export const mensagemAssinada = (timestamp: string, corpoBruto: string) =>
  `${timestamp}.${corpoBruto}`;

export type MotivoRecusa = "ausente" | "timestamp_ausente" | "timestamp_invalido" | "expirada" | "invalida";

export type ResultadoAssinatura =
  | { ok: true }
  | { ok: false; motivo: MotivoRecusa; detalhe: string };

export interface OpcoesVerificacao {
  header?: string;
  headerTimestamp?: string;
  toleranciaSegundos?: number;
  /** Prefixo a remover da assinatura recebida, ex. "sha256=" no estilo do GitHub. */
  prefixo?: string;
  /** Só para teste: fixa o "agora" em segundos. Em produção usa o relógio da função. */
  agoraSegundos?: number;
}

/**
 * Verifica a assinatura do webhook sobre o CORPO BRUTO.
 *
 * O corpo tem de vir como texto, exatamente como chegou: assinatura é sobre bytes. Reserializar
 * o JSON (`JSON.stringify(JSON.parse(x))`) muda espaços e ordem de chave e invalida assinatura
 * legítima — por isso o chamador lê `await req.text()` ANTES de validar com Zod.
 */
export async function verificarHmacSha256(
  req: Request,
  corpoBruto: string,
  segredo: string,
  opcoes: OpcoesVerificacao = {}
): Promise<ResultadoAssinatura> {
  const nomeHeader = opcoes.header ?? HEADER_ASSINATURA;
  const nomeTimestamp = opcoes.headerTimestamp ?? HEADER_TIMESTAMP;
  const tolerancia = opcoes.toleranciaSegundos ?? TOLERANCIA_SEGUNDOS;

  const recebida = req.headers.get(nomeHeader);
  if (!recebida || recebida.trim() === "") {
    return { ok: false, motivo: "ausente", detalhe: `header ${nomeHeader} ausente` };
  }

  const timestamp = req.headers.get(nomeTimestamp);
  if (!timestamp || timestamp.trim() === "") {
    return { ok: false, motivo: "timestamp_ausente", detalhe: `header ${nomeTimestamp} ausente` };
  }
  if (!/^\d{1,15}$/.test(timestamp.trim())) {
    return { ok: false, motivo: "timestamp_invalido", detalhe: "timestamp não é unix em segundos" };
  }

  const agora = opcoes.agoraSegundos ?? Math.floor(Date.now() / 1000);
  const idade = Math.abs(agora - Number(timestamp.trim()));
  if (idade > tolerancia) {
    return {
      ok: false,
      motivo: "expirada",
      detalhe: `assinatura com ${idade}s, acima da tolerância de ${tolerancia}s`,
    };
  }

  const limpa = opcoes.prefixo && recebida.startsWith(opcoes.prefixo)
    ? recebida.slice(opcoes.prefixo.length)
    : recebida;

  const esperada = await assinarHmacSha256(mensagemAssinada(timestamp.trim(), corpoBruto), segredo);
  if (!comparacaoConstante(limpa.trim().toLowerCase(), esperada)) {
    return { ok: false, motivo: "invalida", detalhe: "assinatura não corresponde ao corpo" };
  }
  return { ok: true };
}

/** 401 para assinatura recusada. O `motivo` vai no corpo; o detalhe fica só no log, para não
 *  ensinar um atacante a ajustar a tentativa. */
export function assinaturaRecusada(req: Request, resultado: { motivo: MotivoRecusa; detalhe: string }): Response {
  console.warn(`[webhooks] assinatura recusada (${resultado.motivo}): ${resultado.detalhe}`);
  return erro(req, 401, CODIGOS.UNAUTHORIZED, "Assinatura do webhook inválida", {
    motivo: resultado.motivo,
  });
}

export interface EventoWebhook {
  source: string;
  /** Identificador do emissor externo para este evento. Sem ele não há como detectar retry. */
  externalId?: string | null;
  eventType: string;
  payload: unknown;
}

/**
 * Registra o evento em `webhook_events` (etapa E-028/E-029) e diz se já tinha chegado antes.
 *
 * Com `externalId`: tenta o INSERT; a UNIQUE(source, external_id) em `webhook_events` rejeita
 * (23505) a segunda chegada do mesmo evento — é o próprio banco que decide, não uma leitura antes
 * do insert (que teria corrida entre duas chamadas concorrentes do mesmo retry).
 *
 * Sem `externalId`: não há o que comparar, então grava só para auditoria e `duplicado` é sempre
 * `false` — o chamador que não manda identificador externo não ganha dedupe, só log.
 */
export async function registrarEventoOuDuplicado(
  supabase: SupabaseClient,
  evento: EventoWebhook
): Promise<{ duplicado: boolean; id: string | null }> {
  const { data, error } = await supabase
    .from("webhook_events")
    .insert({
      source: evento.source,
      external_id: evento.externalId ?? null,
      event_type: evento.eventType,
      payload: evento.payload,
      processed_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (!error) return { duplicado: false, id: data?.id ?? null };
  if (error.code === "23505") return { duplicado: true, id: null };
  throw error;
}
