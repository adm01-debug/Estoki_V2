import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { CarrierWebhookSchema, STATUS_RASTREIO_CARRIER } from "./schemas.ts";

/**
 * Etapa E-034 do PLANO_190: o schema do `carrier-webhooks` precisava de enum, data com fuso,
 * regex e `.strict()`. Antes `status` era texto livre e ia direto para `shipments.current_status`;
 * campo com erro de digitacao era aceito e descartado em silencio.
 */

const BASE = {
  carrier: "rodonaves",
  event: "entrega_atualizada",
  tracking_code: "RG123456789BR",
  status: "em_transito",
  occurred_at: "2026-12-16T10:30:00-03:00",
};

Deno.test("carrier: payload completo e valido passa", () => {
  const r = CarrierWebhookSchema.safeParse({ ...BASE, payload: { filial: "SP" } });
  assertEquals(r.success, true);
});

Deno.test("carrier: campo desconhecido e recusado (strict)", () => {
  const r = CarrierWebhookSchema.safeParse({ ...BASE, trackingCode: "RG123456789BR" });
  assertEquals(r.success, false);
});

Deno.test("carrier: status fora do vocabulario e recusado", () => {
  const r = CarrierWebhookSchema.safeParse({ ...BASE, status: "entrgue" });
  assertEquals(r.success, false);
});

Deno.test("carrier: todos os status previstos sao aceitos", () => {
  for (const status of STATUS_RASTREIO_CARRIER) {
    const r = CarrierWebhookSchema.safeParse({ ...BASE, status });
    assertEquals(r.success, true, `status ${status} deveria passar`);
  }
});

Deno.test("carrier: occurred_at sem fuso e recusado", () => {
  const r = CarrierWebhookSchema.safeParse({ ...BASE, occurred_at: "2026-12-16T10:30:00" });
  assertEquals(r.success, false);
});

Deno.test("carrier: occurred_at com fuso e aceito (com e sem milissegundos)", () => {
  for (const valor of [
    "2026-12-16T10:30:00-03:00",
    "2026-12-16T13:30:00.123Z",
  ]) {
    const r = CarrierWebhookSchema.safeParse({ ...BASE, occurred_at: valor });
    assertEquals(r.success, true, `${valor} deveria passar`);
  }
});

Deno.test("carrier: tracking_code com caractere invalido e recusado", () => {
  const r = CarrierWebhookSchema.safeParse({ ...BASE, tracking_code: "RG 123/456" });
  assertEquals(r.success, false);
});

Deno.test("carrier: carrier com espaco e recusado", () => {
  const r = CarrierWebhookSchema.safeParse({ ...BASE, carrier: "rodo naves" });
  assertEquals(r.success, false);
});

Deno.test("carrier: corpo vazio e recusado (nao tem como identificar a origem)", () => {
  const r = CarrierWebhookSchema.safeParse({});
  assertEquals(r.success, false);
});
