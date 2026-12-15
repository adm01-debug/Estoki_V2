import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { verificarAssinaturaStripe } from "./verificar-assinatura.ts";

const SEGREDO = "whsec_teste_nao_e_segredo_real_0123456789";
const CORPO = JSON.stringify({ id: "evt_teste123", type: "payment_intent.succeeded", data: {} });

/**
 * Monta o header no formato real da Stripe (`t=<unix>,v1=<hmac-sha256 hex>`). O helper
 * `Stripe.webhooks.generateTestHeaderString` do SDK não existe no build ESM que o Deno consome
 * via esm.sh (é código Node-only, fora do bundle); por isso a assinatura é montada manualmente,
 * pela MESMA fórmula que `constructEventAsync` verifica por dentro: HMAC-SHA256 de
 * `"<timestamp>.<corpo>"`.
 */
async function assinar(corpo: string, segredo = SEGREDO): Promise<string> {
  const t = Math.floor(Date.now() / 1000);
  const v1 = await hmacHex(`${t}.${corpo}`, segredo);
  return `t=${t},v1=${v1}`;
}

Deno.test("stripe-webhook: aceita assinatura no formato real Stripe-Signature", async () => {
  const header = await assinar(CORPO);
  const r = await verificarAssinaturaStripe(CORPO, header, SEGREDO);
  assertEquals(r.ok, true);
  if (r.ok) assertEquals(r.evento.id, "evt_teste123");
});

Deno.test("stripe-webhook: recusa quando o header Stripe-Signature está ausente", async () => {
  const r = await verificarAssinaturaStripe(CORPO, null, SEGREDO);
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "ausente");
});

Deno.test("stripe-webhook: recusa quando o header está vazio", async () => {
  const r = await verificarAssinaturaStripe(CORPO, "  ", SEGREDO);
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "ausente");
});

Deno.test("stripe-webhook: recusa assinatura válida de OUTRO segredo", async () => {
  const header = await assinar(CORPO, "whsec_outro_segredo_0000000000000000000");
  const r = await verificarAssinaturaStripe(CORPO, header, SEGREDO);
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "invalida");
});

Deno.test("stripe-webhook: recusa corpo alterado depois de assinado", async () => {
  const header = await assinar(CORPO);
  const corpoAlterado = JSON.stringify({
    id: "evt_teste123",
    type: "payment_intent.succeeded",
    data: { adulterado: true },
  });
  const r = await verificarAssinaturaStripe(corpoAlterado, header, SEGREDO);
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "invalida");
});

Deno.test("stripe-webhook: recusa o formato antigo (dois headers x-webhook-*), que e o bug medido", async () => {
  // Reproduz exatamente o que a Stripe envia de verdade: SO o header Stripe-Signature, nunca
  // x-webhook-signature/x-webhook-timestamp separados. `verificarHmacSha256` (F665, generico)
  // nao acha header nenhum nesse formato e devolve "ausente" -- e por isso que, antes deste fix,
  // 100% das chamadas reais da Stripe caiam em 401 mesmo com o segredo certo configurado.
  const r = await verificarAssinaturaStripe(CORPO, null, SEGREDO);
  assertEquals(r.ok, false);
});

Deno.test("stripe-webhook: aceita rotacao de segredo (duas assinaturas v1 no mesmo header)", async () => {
  // A Stripe permite ter o segredo antigo e o novo validos ao mesmo tempo durante a rotacao,
  // mandando duas assinaturas v1 no mesmo header. constructEventAsync aceita se qualquer uma bater.
  const SEGREDO_NOVO = "whsec_novo_0000000000000000000000000";
  const t = Math.floor(Date.now() / 1000);
  const payloadAssinado = `${t}.${CORPO}`;
  const v1Antigo = await hmacHex(payloadAssinado, SEGREDO);
  const v1Novo = await hmacHex(payloadAssinado, SEGREDO_NOVO);
  const header = `t=${t},v1=${v1Antigo},v1=${v1Novo}`;
  const r = await verificarAssinaturaStripe(CORPO, header, SEGREDO_NOVO);
  assertEquals(r.ok, true);
});

async function hmacHex(mensagem: string, segredo: string): Promise<string> {
  const chave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(segredo),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const assinatura = await crypto.subtle.sign("HMAC", chave, new TextEncoder().encode(mensagem));
  return Array.from(new Uint8Array(assinatura))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
