/**
 * Contrato v1 do webhook da Stripe (etapas E-030, E-034 e E-066 do PLANO_190).
 *
 * O que estava no lugar disto, medido em 02/12/2026 em `stripe-webhook/index.ts:5`:
 * `GenericPayloadSchema` — `z.record(z.unknown())`, ou seja, qualquer objeto passa. A funcao
 * validava "e um objeto" e devolvia o proprio corpo com `success: true`. Nao havia como saber se
 * o que chegou era um evento da Stripe, nem qual.
 *
 * DECISOES DESTE ARQUIVO, e a evidencia de cada uma:
 *
 * 1. UMA versao, nao "v1 generica depreciada + v2 estrita". O ADR 0003 (decisao 6) classifica
 *    passar a aplicar `.strict()` como breaking, o que exigiria versao nova — mas isso vale para
 *    emissor que ESTA no ar. Aqui nao ha: antes desta etapa a funcao chamava `exigirSessao(req)`
 *    (`index.ts:12-13` na versao anterior), de modo que qualquer POST da Stripe, que nao manda JWT
 *    de usuario, tomava 401 ANTES do handler. Nenhum evento real foi aceito nesta rota; nao existe
 *    contrato antigo para preservar. Declarar uma "v1 generica" seria manter codigo para ninguem.
 *
 * 2. `origemDaVersao: "header-ou-path"` (decisao 5 do ADR 0003). A Stripe assina o corpo e manda
 *    `Stripe-Signature`; o painel dela nao oferece header customizado por endpoint, entao a versao
 *    tem de poder sair do sufixo `-v<N>` do path (`.../stripe-webhook-v2`). O header continua tendo
 *    precedencia, e com uma versao so o default e a propria "1".
 *
 * 3. `type` NAO e enum. O plano pede "enum dos eventos tratados", mas o aceite do E-036 exige que
 *    evento de tipo NAO tratado responda 200 `ignored: true` — com enum ele responderia 422, e a
 *    Stripe reenviaria por dias um evento que a gente so quer ignorar. A validacao de formato fica
 *    no regex (`a.b`, minusculo, como todo event type da Stripe) e a decisao "trato ou ignoro" fica
 *    em `EVENTOS_TRATADOS`, abaixo, que e lista fechada de verdade.
 *
 * 4. Sem `.datetime()`. O plano pede `datetime()` nas datas; o evento da Stripe nao tem data ISO:
 *    `created` e unix em segundos (inteiro). Validar como ISO recusaria todo evento legitimo.
 *
 * 5. `.strict()` no envelope do evento, nao no recurso. `data.object` e o objeto da Stripe
 *    (PaymentIntent, Invoice, Subscription...), com dezenas de campos que mudam sem aviso: travar
 *    ali seria recusar cobranca legitima. O `.strict()` fica no envelope, que e estavel e
 *    documentado — e e dele que vem o aceite do E-034 (campo desconhecido -> 422). Campo NOVO que
 *    a Stripe acrescente ao envelope e aditivo pelo ADR 0003 (decisao 6): entra aqui como
 *    `optional()`, numa linha, sem v2.
 */
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { defineContract } from "../registry.ts";

/** Formato de `type` na Stripe: segmentos minusculos separados por ponto (`invoice.paid`). */
export const PADRAO_TIPO_EVENTO = /^[a-z0-9_]+(?:\.[a-z0-9_]+)+$/;

/** Formato de `id` de evento na Stripe: prefixo `evt_`. */
export const PADRAO_ID_EVENTO = /^evt_[A-Za-z0-9_]{1,250}$/;

/**
 * Eventos que esta instalacao processa. Derivado do que o proprio sistema cria na Stripe:
 * `create-payment-intent/index.ts:20` (PaymentIntent), `create-subscription/index.ts:18`
 * (Checkout Session de assinatura) e `create-customer/index.ts:38` (Customer).
 *
 * Tipo fora desta lista NAO e erro: e `ignorado`. A Stripe entrega todos os eventos que o endpoint
 * assinou no painel, e recusar o que nao interessa com 4xx faria ela retentar por dias.
 */
export const EVENTOS_TRATADOS = [
  "checkout.session.completed",
  "checkout.session.expired",
  "payment_intent.succeeded",
  "payment_intent.payment_failed",
  "payment_intent.canceled",
  "charge.refunded",
  "invoice.paid",
  "invoice.payment_failed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
] as const;

export type EventoTratado = (typeof EVENTOS_TRATADOS)[number];

export function ehEventoTratado(tipo: string): tipo is EventoTratado {
  return (EVENTOS_TRATADOS as readonly string[]).includes(tipo);
}

/** `request` do evento: quem originou a mudanca. A Stripe manda `null` em evento automatico. */
export const StripeRequisicaoOrigemSchema = z
  .object({
    id: z.string().max(255).nullable().optional(),
    idempotency_key: z.string().max(255).nullable().optional(),
  })
  .strict();

/**
 * `data` do evento. `object` fica como registro livre de proposito (decisao 5 do cabecalho);
 * `previous_attributes` so vem em evento `*.updated`.
 */
export const StripeDadosEventoSchema = z
  .object({
    object: z.record(z.unknown()),
    previous_attributes: z.record(z.unknown()).nullable().optional(),
  })
  .strict();

/**
 * Envelope do evento da Stripe, estrito. Os campos sao os do objeto Event da Stripe; `account` so
 * aparece em conta conectada (Stripe Connect) e por isso e opcional.
 */
export const StripeEventoV1Schema = z
  .object({
    id: z.string().regex(PADRAO_ID_EVENTO, "id de evento da Stripe deve comecar com evt_"),
    object: z.literal("event"),
    type: z
      .string()
      .max(100)
      .regex(PADRAO_TIPO_EVENTO, "type deve ser um event type da Stripe, ex. invoice.paid"),
    api_version: z.string().max(32).nullable().optional(),
    created: z.number().int().nonnegative(),
    data: StripeDadosEventoSchema,
    livemode: z.boolean(),
    pending_webhooks: z.number().int().nonnegative().optional(),
    request: StripeRequisicaoOrigemSchema.nullable().optional(),
    account: z.string().max(255).optional(),
  })
  .strict();

export type StripeEventoV1 = z.infer<typeof StripeEventoV1Schema>;

/** Nome da origem na coluna `webhook_events.source`. */
export const ORIGEM_STRIPE = "stripe";

export const ContratoStripeWebhook = defineContract({
  nome: "stripe-webhook",
  origemDaVersao: "header-ou-path",
  versoes: [
    {
      versao: "1",
      schema: StripeEventoV1Schema,
      status: "ativa",
    },
  ],
});
