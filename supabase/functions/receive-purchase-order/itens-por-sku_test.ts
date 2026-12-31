/** `receive-purchase-order` abre o recebimento com os itens que a tela de compras grava por código. */
import { assertEquals } from "std/assert";

const BASE = "https://projeto.supabase.co";
const SERVICE = "chave-service-role";
const TENANT = "11111111-1111-4111-8111-111111111111";
const COMPRA = "22222222-2222-4222-8222-222222222222";
const PRODUTO = "33333333-3333-4333-8333-333333333333";

Deno.env.set("SUPABASE_URL", BASE);
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE);
Deno.env.set("SUPABASE_ANON_KEY", "chave-anon");

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

let sku = "CAN-1";
let gravado: Record<string, unknown> = {};

// Antes do import: o supabase-js guarda a referencia do `fetch`.
globalThis.fetch = async (entrada: string | URL | Request, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  const tabela = url.pathname.replace("/rest/v1/", "");
  if (req.method !== "GET") {
    gravado[tabela] = await req.json();
    return json(tabela === "receivings" ? { id: "rec-1" } : [], 201);
  }
  if (tabela === "purchase_orders") {
    const items = [{ sku, quantity: 7, unitPrice: 2 }];
    return json([{ id: COMPRA, order_number: "PO-1", status: "sent", items, tenant_id: TENANT }]);
  }
  if (tabela === "produtos") {
    assertEquals(url.searchParams.get("tenant_id"), `eq.${TENANT}`);
    return json(sku === "CAN-1" ? [{ id: PRODUTO, sku }] : []);
  }
  return json([]);
};

let handler: (req: Request) => Promise<Response>;
const original = Deno.serve;
// deno-lint-ignore no-explicit-any
(Deno as any).serve = (h: typeof handler) => {
  handler = h;
  return {};
};
await import("./index.ts");
// deno-lint-ignore no-explicit-any
(Deno as any).serve = original;

async function receber() {
  gravado = {};
  const res = await handler(
    new Request(`${BASE}/functions/v1/receive-purchase-order`, {
      method: "POST",
      headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
      body: JSON.stringify({ purchase_order_id: COMPRA }),
    }),
  );
  return { status: res.status, corpo: await res.json() };
}

// O auth-js liga um timer por client; nao ha o que aguardar no teste.
const teste = (nome: string, fn: () => Promise<void>) =>
  Deno.test({ name: nome, fn, sanitizeOps: false, sanitizeResources: false });

teste("receive-purchase-order: item só com código vira item esperado, na empresa da compra", async () => {
  sku = "CAN-1";
  const { status, corpo } = await receber();
  assertEquals([status, corpo.itens_esperados], [201, 1]);
  const [item] = gravado.receiving_items as Record<string, unknown>[];
  assertEquals([item.product_id, item.expected_quantity, item.tenant_id], [PRODUTO, 7, TENANT]);
  assertEquals((gravado.receivings as Record<string, unknown>).tenant_id, TENANT);
});

teste("receive-purchase-order: código sem cadastro é recusado e nada é gravado", async () => {
  sku = "NAO-EXISTE";
  const { status } = await receber();
  assertEquals([status, gravado], [409, {}]);
});
