/**
 * Contrato do `shipping-track-webhook` — v1 e v2.
 *
 * Esta rota estava publicada e sem contrato: `registry_policy_test.ts` so checa os contratos que
 * existem, entao webhook SEM contrato nenhum escapava inteiro da politica de versionamento. O
 * `webhooks_com_contrato_test.ts` passou a exigir contrato de toda pasta de webhook.
 *
 * Por que existe a v2: a v1 aceita `status` como `z.string().max(120)` -- qualquer texto -- e grava
 * esse texto em `shipments.current_status` (`index.ts:165`), a MESMA coluna onde
 * `carrier-webhooks` grava o enum fechado `STATUS_RASTREIO_CARRIER`
 * (`carrier-webhooks/index.ts:122`). Duas rotas, dois vocabularios, uma coluna: a tela cai em
 * "desconhecido" para tudo que nao sabe ler (`src/pages/IntegracaoTransportadoras.tsx:132`).
 * A v2 fecha o campo no mesmo vocabulario.
 *
 * Compatibilidade retroativa:
 *
 * - a v1 continua **ativa**, e por isso continua sendo a versao padrao (`versaoPadrao` = mais
 *   antiga ativa). Transportadora ja integrada, que nao manda header nem conhece o header, responde
 *   exatamente igual;
 * - o `upcast` normaliza o texto da v1 contra `APELIDOS_DE_STATUS` e, quando nao reconhece, mapeia
 *   para `"desconhecido"` -- a palavra que a tela ja usa -- em vez de inventar um status de
 *   entrega. O texto cru vai junto em `status_original`, entao nada do que a transportadora disse
 *   se perde;
 * - o handler le so o formato canonico (v2), via `aplicarUpcasts`.
 *
 * `origemDaVersao: "header-ou-path"`: transportadora que nao consegue mandar header customizado
 * pede a versao pelo sufixo `-v<N>` do path (mesma decisao dos contratos da Stripe e do carrier).
 */
import {
  ShippingTrackWebhookSchema,
  ShippingTrackWebhookV2Schema,
  STATUS_RASTREIO_SHIPPING_V2,
} from "../../schemas.ts";
import { defineContract } from "../registry.ts";

type StatusV2 = (typeof STATUS_RASTREIO_SHIPPING_V2)[number];

/**
 * Vocabulario que transportadora brasileira manda de fato no campo de status, mapeado para o enum.
 * Entrada nova aqui so com evidencia de payload real -- a lista nao e um dicionario de sinonimos
 * possiveis, e o que ja chegou.
 */
export const APELIDOS_DE_STATUS: ReadonlyMap<string, StatusV2> = new Map([
  ["postado", "postado"],
  ["objeto postado", "postado"],
  ["posted", "postado"],
  ["coletado", "coletado"],
  ["collected", "coletado"],
  ["em transito", "em_transito"],
  ["em_transito", "em_transito"],
  ["in_transit", "em_transito"],
  ["in transit", "em_transito"],
  ["saiu para entrega", "saiu_para_entrega"],
  ["saiu_para_entrega", "saiu_para_entrega"],
  ["out_for_delivery", "saiu_para_entrega"],
  ["tentativa de entrega", "tentativa_entrega"],
  ["tentativa_entrega", "tentativa_entrega"],
  ["delivery_attempt", "tentativa_entrega"],
  ["entregue", "entregue"],
  ["delivered", "entregue"],
  ["devolvido", "devolvido"],
  ["returned", "devolvido"],
  ["extraviado", "extraviado"],
  ["lost", "extraviado"],
  ["cancelado", "cancelado"],
  ["canceled", "cancelado"],
  ["cancelled", "cancelado"],
]);

/** Normaliza o texto livre da v1: minusculo, sem acento, espaco colapsado. */
export function normalizarStatus(texto: string): StatusV2 {
  const chave = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
  return APELIDOS_DE_STATUS.get(chave) ?? "desconhecido";
}

export const ContratoShippingTrackWebhook = defineContract({
  nome: "shipping-track-webhook",
  origemDaVersao: "header-ou-path",
  versoes: [
    {
      versao: "1",
      schema: ShippingTrackWebhookSchema,
      status: "ativa",
      upcast: (dados) => ({
        ...dados,
        status: normalizarStatus(dados.status),
        // O texto cru da transportadora nao se perde: fica para auditoria do que foi normalizado.
        status_original: dados.status,
      }),
    },
    {
      versao: "2",
      schema: ShippingTrackWebhookV2Schema,
      status: "ativa",
    },
  ],
});
