/**
 * Contrato v1 do `webhook-handler` (E-034 do PLANO_190).
 *
 * O que estava no lugar: `WebhookEventSchema` em `_shared/schemas.ts:174` — `z.object` comum, sem
 * `.strict()` e com `data: z.record(z.unknown())`. Qualquer campo extra era aceito em silencio, de
 * modo que um emissor que trocasse o nome de um campo (ex. `eventName`) continuava recebendo 200 e o
 * evento era gravado com `event: undefined`-like. Nao havia como descobrir isso depois.
 *
 * DECISOES:
 *
 * 1. `.strict()` no envelope, nao em `data`. `data` e o payload de negocio do emissor e muda com
 *    frequencia; travar ali recusaria evento legitimo. O envelope (`event`, `data`, `event_id`) e
 *    estavel: campo desconhecido nele e erro de integracao e agora responde 422.
 * 2. `event` com teto de 200 e sem enum. A lista de eventos tratados e do dominio de cada tenant; um
 *    enum fixo aqui faria evento novo ser recusado com 422, e o emissor reenviaria para sempre.
 * 3. `event_id` opcional (E-033): sem ele o evento e processado, so nao ha dedupe de retry.
 */
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { defineContract } from "../registry.ts";

export const WebhookEventoV1Schema = z
  .object({
    event: z.string().min(1).max(200),
    data: z.record(z.unknown()).optional().default({}),
    event_id: z.string().min(1).max(200).optional(),
  })
  .strict();

export type WebhookEventoV1 = z.infer<typeof WebhookEventoV1Schema>;

export const ContratoWebhookHandler = defineContract({
  nome: "webhook-handler",
  origemDaVersao: "header",
  versoes: [
    {
      versao: "1",
      schema: WebhookEventoV1Schema,
      status: "ativa",
    },
  ],
});
