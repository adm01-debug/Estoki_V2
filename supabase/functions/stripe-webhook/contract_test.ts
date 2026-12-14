/**
 * Contract test HTTP real do `stripe-webhook` (E-036).
 *
 * Antes disto o webhook só tinha teste de schema e o golden de compatibilidade (#1206).
 * Nenhum dos dois via a `Response`: um handler que devolvesse 200 em assinatura recusada
 * passaria verde e o Stripe marcaria o evento como entregue.
 *
 * O harness `servir` funciona aqui porque a função registra `Deno.serve`.
 */
import { assertEquals } from "std/assert";

import { expectMethodNotAllowed, expectSemSessao, servir } from "../_shared/testing/contract.ts";

const FN = new URL("./index.ts", import.meta.url).href;
const SEGREDO = "whsec_contrato_de_teste";

async function comSegredo<T>(fn: () => Promise<T>): Promise<T> {
  const antes = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  Deno.env.set("STRIPE_WEBHOOK_SECRET", SEGREDO);
  try {
    return await fn();
  } finally {
    if (antes === undefined) Deno.env.delete("STRIPE_WEBHOOK_SECRET");
    else Deno.env.set("STRIPE_WEBHOOK_SECRET", antes);
  }
}

Deno.test("stripe-webhook: GET não é contrato — 405 com Allow: POST", async () => {
  await comSegredo(async () => {
    const fn = await servir(FN);
    try {
      await expectMethodNotAllowed(await fn.get(), ["POST"]);
    } finally {
      await fn.parar();
    }
  });
});

Deno.test("stripe-webhook: POST sem `stripe-signature` é 401, não 200", async () => {
  await comSegredo(async () => {
    const fn = await servir(FN);
    try {
      const res = await fn.post({ id: "evt_1", type: "checkout.session.completed" });
      await expectSemSessao(res);
      const json = await res.json();
      assertEquals(json.success, false);
      assertEquals(json.code, "UNAUTHORIZED");
    } finally {
      await fn.parar();
    }
  });
});

Deno.test("stripe-webhook: POST com assinatura inválida é 401", async () => {
  await comSegredo(async () => {
    const fn = await servir(FN);
    try {
      const res = await fn.post(
        { id: "evt_1", type: "checkout.session.completed" },
        { "stripe-signature": "t=1,v1=deadbeef" },
      );
      await expectSemSessao(res);
    } finally {
      await fn.parar();
    }
  });
});

Deno.test("stripe-webhook: sem segredo configurado responde 503 e não finge sucesso", async () => {
  const antes = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  Deno.env.delete("STRIPE_WEBHOOK_SECRET");
  const fn = await servir(FN);
  try {
    const res = await fn.post({ id: "evt_1", type: "checkout.session.completed" });
    // 503, não 401: a assinatura está certa em forma, o ambiente é que não está pronto.
    // Se virasse 200 o Stripe pararia de reenviar e o pagamento se perderia em silêncio.
    assertEquals(res.status, 503);
    const json = await res.json();
    assertEquals(json.code, "DEPENDENCY_ERROR");
  } finally {
    await fn.parar();
    if (antes !== undefined) Deno.env.set("STRIPE_WEBHOOK_SECRET", antes);
  }
});
