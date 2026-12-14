import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { PrometheusRegistry } from "../_shared/prometheus.ts";
import {
  adicionarWebhooksAoRegistry,
  agregarWebhooks,
  ORIGEM_DESCONHECIDA,
  type WebhookEventRow,
} from "./webhooks.ts";

const AGORA = Date.parse("2026-12-25T12:00:00.000Z");
const seg = (s: number) => new Date(AGORA - s * 1000).toISOString();

const linha = (over: Partial<WebhookEventRow>): WebhookEventRow => ({
  source: "stripe",
  status: "processado",
  signature_valid: true,
  recebido_em: seg(10),
  ...over,
});

Deno.test("agrega por origem e status", () => {
  const a = agregarWebhooks(
    [
      linha({}),
      linha({ status: "erro" }),
      linha({ source: "carrier", status: "erro" }),
    ],
    AGORA,
  );
  const totais = [...a.porOrigemStatus.values()].map((v) => `${v.source}/${v.status}=${v.total}`);
  assertEquals(totais.sort(), ["carrier/erro=1", "stripe/erro=1", "stripe/processado=1"]);
});

Deno.test("idade usa o evento mais recente de cada origem", () => {
  const a = agregarWebhooks(
    [linha({ recebido_em: seg(600) }), linha({ recebido_em: seg(30) })],
    AGORA,
  );
  assertEquals(a.idadeDoUltimo.get("stripe"), 30);
});

Deno.test("assinatura invalida e contada por origem", () => {
  const a = agregarWebhooks(
    [
      linha({ signature_valid: false }),
      linha({ signature_valid: false }),
      linha({ source: "carrier" }),
    ],
    AGORA,
  );
  assertEquals(a.assinaturaInvalida.get("stripe"), 2);
  assertEquals(a.assinaturaInvalida.get("carrier"), undefined);
});

Deno.test("data ilegivel nao gera idade falsa, mas conta no total", () => {
  const a = agregarWebhooks([linha({ recebido_em: "nao-e-data" })], AGORA);
  assertEquals(a.idadeDoUltimo.size, 0);
  assertEquals([...a.porOrigemStatus.values()][0].total, 1);
});

Deno.test("origem e status vazios caem no rotulo desconhecido", () => {
  const a = agregarWebhooks([linha({ source: "  ", status: null })], AGORA);
  const v = [...a.porOrigemStatus.values()][0];
  assertEquals(v.source, ORIGEM_DESCONHECIDA);
  assertEquals(v.status, ORIGEM_DESCONHECIDA);
});

Deno.test("registry expoe as tres familias", () => {
  const reg = new PrometheusRegistry();
  adicionarWebhooksAoRegistry(
    reg,
    agregarWebhooks([linha({}), linha({ signature_valid: false })], AGORA),
  );
  const txt = reg.render();
  for (
    const nome of [
      "estoki_webhook_eventos_total",
      "estoki_webhook_assinatura_invalida_total",
      "estoki_webhook_ultimo_evento_segundos",
    ]
  ) {
    if (!txt.includes(`# TYPE ${nome} gauge`)) throw new Error(`familia ausente: ${nome}`);
  }
});
