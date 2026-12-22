/**
 * F181 — contratos de entrada de `receiving-create`, `receiving-confirm` e `queue-retry`.
 * Antes as tres usavam `GenericPayloadSchema` (qualquer objeto passava) e liam o corpo cru.
 */
import { assertEquals } from "std/assert";
import {
  QueueRetrySchema,
  ReceivingConfirmSchema,
  ReceivingCreateSchema,
} from "./schemas.ts";

const UUID = "11111111-1111-4111-8111-111111111111";

Deno.test("receiving-create: aceita carga valida", () => {
  const v = ReceivingCreateSchema.safeParse({
    supplier_id: UUID,
    expected_date: "2026-12-26",
    items: [{ product_id: UUID, expected_quantity: 10 }],
  });
  assertEquals(v.success, true);
});

Deno.test("receiving-create: recusa carga sem itens ou com quantidade negativa", () => {
  assertEquals(
    ReceivingCreateSchema.safeParse({ supplier_id: UUID, expected_date: "2026-12-26", items: [] }).success,
    false,
  );
  assertEquals(
    ReceivingCreateSchema.safeParse({
      supplier_id: UUID,
      expected_date: "2026-12-26",
      items: [{ product_id: UUID, expected_quantity: -1 }],
    }).success,
    false,
  );
});

Deno.test("receiving-create: recusa data fora do formato AAAA-MM-DD", () => {
  assertEquals(
    ReceivingCreateSchema.safeParse({
      supplier_id: UUID,
      expected_date: "26/12/2026",
      items: [{ product_id: UUID, expected_quantity: 1 }],
    }).success,
    false,
  );
});

Deno.test("receiving-confirm: aceita conferencia e recusa qualidade fora do enum", () => {
  const ok = ReceivingConfirmSchema.safeParse({
    receiving_id: UUID,
    items: [{ item_id: UUID, received_quantity: 8, quality_status: "approved" }],
  });
  assertEquals(ok.success, true);
  const ruim = ReceivingConfirmSchema.safeParse({
    receiving_id: UUID,
    items: [{ item_id: UUID, received_quantity: 8, quality_status: "aprovado" }],
  });
  assertEquals(ruim.success, false);
});

Deno.test("receiving-confirm: recusa quantidade recebida negativa e lista vazia", () => {
  assertEquals(
    ReceivingConfirmSchema.safeParse({
      receiving_id: UUID,
      items: [{ item_id: UUID, received_quantity: -1 }],
    }).success,
    false,
  );
  assertEquals(ReceivingConfirmSchema.safeParse({ receiving_id: UUID, items: [] }).success, false);
});

Deno.test("queue-retry: recusa job_id que nao e UUID e backoff fora da faixa", () => {
  assertEquals(QueueRetrySchema.safeParse({}).success, true);
  assertEquals(QueueRetrySchema.safeParse({ job_id: "abc" }).success, false);
  assertEquals(QueueRetrySchema.safeParse({ backoff_minutes: 0 }).success, false);
  assertEquals(QueueRetrySchema.safeParse({ max_retries: 11 }).success, false);
});

Deno.test("notificacao: exige titulo e aceita apontar para o registro de origem", async () => {
  const { NotificacaoEnvioSchema } = await import("./schemas.ts");
  assertEquals(NotificacaoEnvioSchema.safeParse({ corpo: "sem titulo" }).success, false);
  assertEquals(
    NotificacaoEnvioSchema.safeParse({ titulo: "Estoque baixo", referencia_id: UUID }).success,
    true,
  );
  assertEquals(
    NotificacaoEnvioSchema.safeParse({ titulo: "Estoque baixo", referencia_id: "x" }).success,
    false,
  );
});
