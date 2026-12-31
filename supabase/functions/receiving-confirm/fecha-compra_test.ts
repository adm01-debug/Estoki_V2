/** `receiving-confirm` fecha a ordem de compra quando tudo dela chegou. PostgREST falso. */
import { assertEquals } from "std/assert";

const BASE = "https://projeto.supabase.co";
const SERVICE = "chave-service-role";
const TENANT = "11111111-1111-4111-8111-111111111111";
const COMPRA = "22222222-2222-4222-8222-222222222222";
const PRODUTO = "33333333-3333-4333-8333-333333333333";
const RECEBIMENTO = "44444444-4444-4444-8444-444444444444";
const ITEM = "55555555-5555-4555-8555-555555555555";

Deno.env.set("SUPABASE_URL", BASE);
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE);
Deno.env.set("SUPABASE_ANON_KEY", "chave-anon");

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

let entregueAntes = 0;
let compraVinculada: string | null = COMPRA;
let falharCompra = false;
let recebido = 0;
let compraGravada: Record<string, unknown> | null = null;

// Antes do import: o supabase-js guarda a referencia do `fetch`.
globalThis.fetch = async (entrada: string | URL | Request, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  const tabela = url.pathname.replace("/rest/v1/", "");
  const corpo = req.method === "GET" ? null : await req.json();

  if (tabela === "purchase_orders") {
    if (falharCompra) return json({ message: "banco fora" }, 500);
    assertEquals(url.searchParams.get("tenant_id"), `eq.${TENANT}`);
    if (req.method === "PATCH") {
      compraGravada = corpo;
      return json([{ id: COMPRA }]);
    }
    return json([{ items: [{ sku: "CAN-1", quantity: 10, unitPrice: 2 }] }]);
  }
  if (tabela === "receiving_items") {
    if (req.method === "PATCH") {
      recebido = corpo.received_quantity;
      return json([{ id: ITEM }]);
    }
    if (url.searchParams.has("receivings.purchase_order_id")) {
      return json([
        { product_id: PRODUTO, received_quantity: entregueAntes, produtos: { sku: "CAN-1" } },
        { product_id: PRODUTO, received_quantity: recebido, produtos: { sku: "CAN-1" } },
      ]);
    }
    return json([{ status: "received" }]);
  }
  if (tabela === "receivings" && req.method === "GET") {
    return json({ id: RECEBIMENTO, purchase_order_id: compraVinculada, tenant_id: TENANT });
  }
  return json([], req.method === "POST" ? 201 : 200);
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

async function confirmar(quantidade: number) {
  compraGravada = null;
  const res = await handler(
    new Request(`${BASE}/functions/v1/receiving-confirm`, {
      method: "POST",
      headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        receiving_id: RECEBIMENTO,
        items: [{ item_id: ITEM, received_quantity: quantidade }],
      }),
    }),
  );
  return { status: res.status, corpo: await res.json() };
}

// O auth-js liga um timer por client; nao ha o que aguardar no teste.
const teste = (nome: string, fn: () => Promise<void>) =>
  Deno.test({ name: nome, fn, sanitizeOps: false, sanitizeResources: false });

teste("receiving-confirm: chegou tudo, a compra fecha", async () => {
  entregueAntes = 4;
  const { status, corpo } = await confirmar(6);
  assertEquals([status, corpo.compra_fechada], [200, true]);
  assertEquals((compraGravada as Record<string, unknown> | null)?.status, "received");
});

teste("receiving-confirm: faltou peça, a compra continua aberta", async () => {
  entregueAntes = 0;
  const { status, corpo } = await confirmar(6);
  assertEquals([status, corpo.status, corpo.compra_fechada], [200, "completed", false]);
  assertEquals(compraGravada, null);
});

teste("receiving-confirm: recebimento sem compra não mexe em compra nenhuma", async () => {
  compraVinculada = null;
  const { corpo } = await confirmar(10);
  compraVinculada = COMPRA;
  assertEquals([corpo.compra_fechada, compraGravada], [false, null]);
});

teste("receiving-confirm: falha ao fechar a compra não derruba a conferência", async () => {
  falharCompra = true;
  const { status, corpo } = await confirmar(10);
  falharCompra = false;
  assertEquals([status, corpo.success, corpo.compra_fechada], [200, true, false]);
});
