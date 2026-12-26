/**
 * Indice dos contratos de webhook (E-034 do PLANO_190).
 *
 * Existe para que o inventario de contratos (E-091) e o teste de estrito encontrem todos de uma
 * vez, sem lista escrita a mao que envelhece.
 *
 * NAO reexporta os contratos: `descobrirContratos` em `../registry.ts` varre este diretorio e
 * coletaria os mesmos contratos duas vezes (do arquivo `.v1.ts` e daqui), o que dispara a guarda
 * "dois contratos nao podem usar o mesmo nome". Quem quer o contrato importa o `.v1.ts`.
 */
import type { Contrato } from "../registry.ts";

import { ContratoCarrierWebhooks } from "./carrier-webhooks.v1.ts";
import { ContratoShippingTrackWebhook } from "./shipping-track-webhook.v1.ts";
import { ContratoStripeWebhook } from "./stripe-webhook.v1.ts";
import { ContratoWebhookHandler } from "./webhook-handler.v1.ts";
import { ContratoWebhookReceiver } from "./webhook-receiver.v1.ts";
import { ContratoWebhookReplay } from "./webhook-replay.v1.ts";

/** Todos os contratos de webhook por nome de funcao. */
export const CONTRATOS_WEBHOOK: readonly Contrato[] = [
  ContratoCarrierWebhooks,
  ContratoShippingTrackWebhook,
  ContratoStripeWebhook,
  ContratoWebhookHandler,
  ContratoWebhookReceiver,
  ContratoWebhookReplay,
];

export function contratoDeWebhook(nome: string): Contrato | undefined {
  return CONTRATOS_WEBHOOK.find((c) => c.nome === nome);
}
