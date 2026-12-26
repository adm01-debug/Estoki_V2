/**
 * Contrato v1 do `shipping-track-webhook`.
 *
 * Esta rota estava publicada e sem contrato: `registry_policy_test.ts` so checa os contratos que
 * existem, entao webhook SEM contrato nenhum escapava inteiro da politica de versionamento. O
 * `webhooks_com_contrato_test.ts` passou a exigir contrato de toda pasta de webhook.
 *
 * O schema NAO e redeclarado: `ShippingTrackWebhookSchema` (`_shared/schemas.ts`) e a unica fonte.
 *
 * `origemDaVersao: "header-ou-path"`: transportadora que nao consegue mandar header customizado
 * pede a versao pelo sufixo `-v<N>` do path (mesma decisao dos contratos da Stripe e do carrier).
 *
 * Nasce em "1" e ativa: sem header, `resolveVersion` entrega a versao mais antiga ativa, entao o
 * comportamento de todo emissor ja publicado fica identico ao de antes deste contrato existir.
 */
import { ShippingTrackWebhookSchema } from "../../schemas.ts";
import { defineContract } from "../registry.ts";

export const ContratoShippingTrackWebhook = defineContract({
  nome: "shipping-track-webhook",
  origemDaVersao: "header-ou-path",
  versoes: [
    {
      versao: "1",
      schema: ShippingTrackWebhookSchema,
      status: "ativa",
    },
  ],
});
