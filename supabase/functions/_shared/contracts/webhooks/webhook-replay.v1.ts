/**
 * Contrato v1 do `webhook-replay`.
 *
 * Rota publicada e sem contrato ate aqui. O schema e o `ReplaySchema` (`_shared/schemas.ts`), que
 * ja e `.strict()` e exige `event_id` uuid; nao e redeclarado.
 *
 * `origemDaVersao: "header"` (e nao "header-ou-path"): diferente dos outros tres, quem chama o
 * replay e a propria operacao autenticada como admin, nao um emissor externo que possa estar preso
 * a um endpoint sem header customizado. Abrir o sufixo de path aqui seria superficie sem demanda.
 */
import { ReplaySchema } from "../../schemas.ts";
import { defineContract } from "../registry.ts";

export const ContratoWebhookReplay = defineContract({
  nome: "webhook-replay",
  origemDaVersao: "header",
  versoes: [
    {
      versao: "1",
      schema: ReplaySchema,
      status: "ativa",
    },
  ],
});
