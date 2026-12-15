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
import { redact } from "./logger.ts";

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
    ["sign"],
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

export type MotivoRecusa =
  | "ausente"
  | "timestamp_ausente"
  | "timestamp_invalido"
  | "expirada"
  | "invalida";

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
  opcoes: OpcoesVerificacao = {},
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
export function assinaturaRecusada(
  req: Request,
  resultado: { motivo: MotivoRecusa; detalhe: string },
): Response {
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
  evento: EventoWebhook,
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

// =============================================================================================
// Persistência e idempotência do evento (etapa E-029 / tabela do E-028)
//
// A tabela é `public.webhook_events`, criada em
// supabase/migrations/20261202160000_WEBHOOK_events.sql. As decisões estão em
// docs/adr/0002-webhooks.md; o que importa para quem chama daqui:
//
// 1. A linha nasce ANTES do processamento, com `status = 'recebido'`. Sem isso, evento que falha
//    no processamento desaparece sem rastro — e é justamente o caso em que alguém precisa do
//    payload.
// 2. Idempotência é `UNIQUE (source, external_id)` com nulos DISTINTOS. Origem que não manda
//    `external_id` é auditada mas NÃO é deduplicada; não há como deduplicar o que a origem não
//    identifica.
// 3. As duas funções abaixo chamam RPC, não `.from().insert()`. Não é preferência de estilo:
//    o `INSERT ... ON CONFLICT DO NOTHING` e o `tentativas = tentativas + 1` precisam ser
//    atômicos. Fazer `select` e depois `insert` pelo PostgREST abre janela de corrida — duas
//    invocações do mesmo evento passariam as duas pelo `select` vazio.
// 4. O payload NUNCA entra em log aqui. Vai para a coluna `payload` e mais nada.
// =============================================================================================

/** Os 4 valores do CHECK de `webhook_events.status`. */
export const STATUS_EVENTO = ["recebido", "processado", "erro", "ignorado"] as const;
export type StatusEvento = (typeof STATUS_EVENTO)[number];
/** `recebido` é o estado inicial da linha; `markProcessed` só escreve os outros três. */
export type StatusFinal = Exclude<StatusEvento, "recebido">;

/** Mínimo do cliente Supabase que estas funções usam. Estrutural de propósito: o cliente real do
 *  `@supabase/supabase-js` e o `fakeSupabase()` de `_shared/testing/contract.ts` servem os dois. */
export interface ClienteEventos {
  rpc(
    nome: string,
    args?: Record<string, unknown>,
  ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
}

/** O banco recusou gravar o evento. Quem captura devolve 503: aceitar sem gravar faria a origem
 *  achar que entregou, e o evento sumiria. */
export class FalhaEventoWebhook extends Error {
  constructor(readonly operacao: "registrar" | "marcar", causa: string) {
    super(`falha ao ${operacao} evento de webhook: ${causa}`);
    this.name = "FalhaEventoWebhook";
  }
}

export interface EntradaEvento {
  /** Origem: `stripe`, `carrier`, `generico`, `interno`. */
  source: string;
  /** Id do evento NO SISTEMA DE ORIGEM. `null`/ausente quando a origem não identifica o evento. */
  externalId?: string | null;
  eventType?: string | null;
  /** Versão do contrato em que o payload CHEGOU. Default `v1` (o da coluna). */
  version?: string;
  payload: unknown;
  /** Resultado da verificação de assinatura. `null` quando não houve verificação. */
  signatureValid?: boolean | null;
}

export interface EventoRegistrado {
  id: string;
  /** `true` = conflito no UNIQUE(source, external_id): a origem reenviou. Não é erro. */
  duplicado: boolean;
}

/** `jsonb` do Postgres chega como objeto; array só se alguém trocar a função por `returns table`.
 *  Aceitar os dois é mais barato que descobrir isso em produção. */
function primeiraLinha(data: unknown): Record<string, unknown> | null {
  const bruto = Array.isArray(data) ? data[0] : data;
  return bruto && typeof bruto === "object" ? (bruto as Record<string, unknown>) : null;
}

/**
 * Grava o evento recebido e diz se já havia chegado antes.
 *
 * Replay NÃO sobrescreve nada: devolve o `id` da linha original com `duplicado: true`, e o
 * payload que ficou gravado é o do primeiro recebimento. É isso que dá o contrato
 * `{ received: true, duplicate: true }` com status 200 — devolver 4xx/5xx faria a origem
 * retentar para sempre por estar fazendo o certo.
 */
export async function recordEvent(
  supabase: ClienteEventos,
  entrada: EntradaEvento,
): Promise<EventoRegistrado> {
  const externalId = entrada.externalId ?? null;
  const version = entrada.version ?? "v1";
  try {
    const { data, error } = await supabase.rpc("webhook_event_registrar", {
      p_source: entrada.source,
      p_external_id: externalId,
      p_event_type: entrada.eventType ?? null,
      p_version: version,
      p_payload: entrada.payload,
      p_signature_valid: entrada.signatureValid ?? null,
    });
    if (error) throw new FalhaEventoWebhook("registrar", error.message);

    const linha = primeiraLinha(data);
    const id = typeof linha?.id === "string" ? linha.id : null;
    if (!id) {
      throw new FalhaEventoWebhook("registrar", "a função não devolveu id");
    }
    const duplicado = linha?.duplicado === true;

    // Sem payload no log, nunca. Só o suficiente para achar a linha depois.
    console.info(
      "[webhooks] evento registrado",
      JSON.stringify(
        redact({
          id,
          source: entrada.source,
          external_id: externalId,
          event_type: entrada.eventType ?? null,
          version,
          signature_valid: entrada.signatureValid ?? null,
          duplicado,
        }),
      ),
    );
    return { id, duplicado };
  } catch (e) {
    if (e instanceof FalhaEventoWebhook) {
      console.error(`[webhooks] ${e.message} (source=${entrada.source})`);
      throw e;
    }
    const causa = e instanceof Error ? e.message : String(e);
    console.error(`[webhooks] falha inesperada ao registrar evento (source=${entrada.source})`);
    throw new FalhaEventoWebhook("registrar", causa);
  }
}

export interface MarcacaoEvento {
  status: StatusFinal;
  /** Mensagem de erro do processamento. Só faz sentido com `status: "erro"`. */
  erro?: string | null;
}

export interface EventoMarcado {
  id: string | null;
  /** `false` = nenhuma linha com esse id. Não lança: o chamador decide se é erro dele. */
  encontrado: boolean;
  status?: StatusEvento;
  /** Valor DEPOIS do incremento. Só cresce; não há reset. */
  tentativas?: number;
}

/**
 * Fecha o evento: grava `status`, `erro`, `processado_em` e incrementa `tentativas`.
 *
 * O incremento acontece dentro de `public.webhook_event_marcar_processado`, num único UPDATE,
 * porque `tentativas = tentativas + 1` pelo PostgREST exigiria ler-e-escrever — com corrida
 * entre o replay (E-043) e a chamada original.
 */
export async function markProcessed(
  supabase: ClienteEventos,
  id: string,
  marcacao: MarcacaoEvento,
): Promise<EventoMarcado> {
  try {
    const { data, error } = await supabase.rpc("webhook_event_marcar_processado", {
      p_id: id,
      p_status: marcacao.status,
      p_erro: marcacao.erro ?? null,
    });
    if (error) throw new FalhaEventoWebhook("marcar", error.message);

    const linha = primeiraLinha(data);
    const encontrado = linha?.encontrado === true;
    if (!encontrado) {
      console.warn(`[webhooks] markProcessed não encontrou o evento ${id}`);
      return { id: null, encontrado: false };
    }
    return {
      id: typeof linha?.id === "string" ? linha.id : id,
      encontrado: true,
      status: typeof linha?.status === "string" ? (linha.status as StatusEvento) : marcacao.status,
      tentativas: typeof linha?.tentativas === "number" ? linha.tentativas : undefined,
    };
  } catch (e) {
    if (e instanceof FalhaEventoWebhook) {
      console.error(`[webhooks] ${e.message} (id=${id})`);
      throw e;
    }
    const causa = e instanceof Error ? e.message : String(e);
    console.error(`[webhooks] falha inesperada ao marcar o evento ${id}`);
    throw new FalhaEventoWebhook("marcar", causa);
  }
}

/** 503 para falha de persistência do evento. O corpo não carrega payload nem mensagem do banco:
 *  a causa fica no log. */
export function falhaPersistencia(req: Request, falha: FalhaEventoWebhook): Response {
  return erro(req, 503, CODIGOS.DEPENDENCY_ERROR, "Não foi possível registrar o evento", {
    operacao: falha.operacao,
  });
}

// =============================================================================================
// Resolucao da transportadora a partir do corpo (E-043: compartilhado com o replay)
// =============================================================================================

/**
 * Nome da transportadora do corpo bruto do webhook, antes de qualquer validacao de schema.
 *
 * Vive aqui, e nao em `carrier-webhooks/`, porque o replay (E-043) precisa da MESMA regra para
 * escolher o segredo. Duas implementacoes divergiriam na normalizacao e o replay assinaria com
 * uma variavel de ambiente que o handler nao le.
 */
export function lerCarrier(corpoBruto: string): string {
  let bruto: unknown;
  try {
    bruto = JSON.parse(corpoBruto);
  } catch {
    return "";
  }
  if (!bruto || typeof bruto !== "object") return "";
  const valor = (bruto as Record<string, unknown>).carrier;
  return typeof valor === "string" ? valor.trim() : "";
}

/** Nome da variavel de ambiente com o segredo desta transportadora. So caracteres ASCII
 *  seguros para nome de env var — uma transportadora com nome "estranho" no corpo nao deve
 *  conseguir sondar nomes de variavel arbitrarios. */
export function nomeSegredoCarrier(carrier: string): string {
  const normalizado = carrier.toUpperCase().replace(/[^A-Z0-9]/g, "_");
  return `CARRIER_WEBHOOK_SECRET_${normalizado}`;
}
