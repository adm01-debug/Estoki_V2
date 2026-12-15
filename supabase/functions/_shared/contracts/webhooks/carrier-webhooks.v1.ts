/**
 * Contrato v1 do `carrier-webhooks` (E-034 do PLANO_190).
 *
 * O schema NAO e redeclarado aqui: `CarrierWebhookSchema` (`_shared/schemas.ts:556`) ja e `.strict()`
 * e ja tem `status` como enum fechado de `STATUS_RASTREIO_CARRIER`. Duplicar o schema criaria duas
 * fontes que envelhecem em ritmos diferentes — o erro que este contrato existe para evitar. O papel
 * deste arquivo e declarar a VERSAO e o transporte; o formato continua num lugar so.
 *
 * `origemDaVersao: "header-ou-path"`: transportadora que nao consegue mandar header customizado
 * pode pedir a versao pelo sufixo `-v<N>` do path (mesma decisao do contrato da Stripe).
 *
 * Esta e a unica rota de webhook publicada hoje — por isso a versao nasce em "1" e o comportamento
 * sem header e identico ao de antes (versao padrao = versao mais antiga ativa).
 */
import { CarrierWebhookSchema } from "../../schemas.ts";
import { defineContract } from "../registry.ts";

export const ContratoCarrierWebhooks = defineContract({
  nome: "carrier-webhooks",
  origemDaVersao: "header-ou-path",
  versoes: [
    {
      versao: "1",
      schema: CarrierWebhookSchema,
      status: "ativa",
    },
  ],
});
