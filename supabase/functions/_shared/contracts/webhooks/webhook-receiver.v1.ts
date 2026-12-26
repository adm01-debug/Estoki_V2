/**
 * Contrato do `webhook-receiver` — v1 e v2.
 *
 * Por que existe a v2: na v1 o campo `source` e opcional e cai no literal "webhook-receiver"
 * quando falta (`index.ts`, antes deste contrato). Como `registrarEventoOuDuplicado` deduplica por
 * (source, external_id), dois provedores diferentes que usem o mesmo `event_id` colidem -- e o
 * segundo evento e gravado como "duplicado" sem que ninguem perceba. A v2 torna `source`
 * obrigatorio e fecha a colisao.
 *
 * Compatibilidade retroativa, que e o ponto do versionamento:
 *
 * - a v1 continua **ativa**, e por isso continua sendo a versao padrao (`versaoPadrao` = mais
 *   antiga ativa). Emissor publicado que nao manda header nem conhece o header responde igual;
 * - o `upcast` da v1 preenche `source` com o mesmo literal que o handler usava antes, entao o
 *   payload antigo chega no formato canonico sem mudar de comportamento;
 * - o handler le SO o formato canonico (v2), via `aplicarUpcasts`. Nao ha `if (versao === "1")`
 *   espalhado pelo codigo -- que e como versionamento costuma apodrecer.
 *
 * Quando a v1 for descontinuada, basta trocar `status` para "depreciada" e dar um `sunset`: o
 * registry passa a responder `Deprecation`/`Sunset`/`Link` para quem ainda manda v1, e so entao o
 * padrao anda para a v2. O cenario de descontinuacao esta coberto em
 * `webhooks_compat_test.ts` sobre o contrato real.
 */
import { WebhookReceiverSchema, WebhookReceiverV2Schema } from "../../schemas.ts";
import { defineContract } from "../registry.ts";

/** Origem atribuida ao evento v1 que nao declara `source`: o mesmo literal de antes do contrato. */
export const SOURCE_PADRAO_V1 = "webhook-receiver";

export const ContratoWebhookReceiver = defineContract({
  nome: "webhook-receiver",
  origemDaVersao: "header-ou-path",
  versoes: [
    {
      versao: "1",
      schema: WebhookReceiverSchema,
      status: "ativa",
      upcast: (dados) => ({
        event: dados.event,
        event_id: dados.event_id,
        source: dados.source ?? SOURCE_PADRAO_V1,
        data: dados.data,
      }),
    },
    {
      versao: "2",
      schema: WebhookReceiverV2Schema,
      status: "ativa",
    },
  ],
});
