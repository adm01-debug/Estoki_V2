/** `receiving-create` grava so coluna que existe em producao e no tenant do fornecedor. PostgREST falso. */
import { assertEquals } from "std/assert";

const BASE = "https://projeto.supabase.co";
const SERVICE = "chave-service-role";
const TENANT = "11111111-1111-4111-8111-111111111111";
const FORNECEDOR = "22222222-2222-4222-8222-222222222222";
const PRODUTO = "33333333-3333-4333-8333-333333333333";

Deno.env.set("SUPABASE_URL", BASE);
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE);
Deno.env.set("SUPABASE_ANON_KEY", "chave-anon");

// Colunas de producao (types.ts); insert com chave fora daqui e PGRST204, como no PostgREST real.
const COLUNAS: Record<string, string[]> = {
  receivings:
    "id receiving_number purchase_order_id status items received_by confirmed_by confirmed_at created_at updated_at tenant_id"
      .split(" "),
  receiving_items:
    "id receiving_id product_id expected_quantity received_quantity lot_number expiration_date notes quality_status received_at status tenant_id"
      .split(" "),
  audit_log: "action entity_type entity_id metadata tenant_id".split(" "),
};

let gravado: Record<string, Record<string, unknown>[]> = {};

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

// Antes do import: o supabase-js guarda a referencia do `fetch`.
globalThis.fetch = async (entrada: string | URL | Request, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  const tabela = url.pathname.replace("/rest/v1/", "");
  if (req.method === "POST") {
    const corpo = await req.json();
    const linhas: Record<string, unknown>[] = Array.isArray(corpo) ? corpo : [corpo];
    const estranha = linhas.flatMap(Object.keys).find((c) => !COLUNAS[tabela]?.includes(c));
    if (estranha) return json({ code: "PGRST204", message: `coluna ${estranha} nao existe` }, 400);
    gravado[tabela] = linhas;
    return json({ id: "rec-1", ...linhas[0] }, 201);
  }
  const achou = tabela === "suppliers" && url.searchParams.get("id") === `eq.${FORNECEDOR}`;
  return json(achou ? [{ id: FORNECEDOR, tenant_id: TENANT }] : []);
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

function chamar(corpo: Record<string, unknown>) {
  gravado = {};
  return handler(
    new Request(`${BASE}/functions/v1/receiving-create`, {
      method: "POST",
      headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        supplier_id: FORNECEDOR,
        expected_date: "2027-01-10",
        items: [{ product_id: PRODUTO, expected_quantity: 3 }],
        notes: "carga da manha",
        ...corpo,
      }),
    }),
  );
}

// O auth-js liga um timer por client; nao ha o que aguardar no teste.
const teste = (nome: string, fn: () => Promise<void>) =>
  Deno.test({ name: nome, fn, sanitizeOps: false, sanitizeResources: false });

teste("receiving-create: abre o recebimento no tenant do fornecedor, so com coluna real", async () => {
  const res = await chamar({});
  assertEquals(res.status, 200);
  const corpo = await res.json();
  assertEquals(gravado.receivings[0].tenant_id, TENANT);
  assertEquals(gravado.receivings[0].receiving_number, corpo.receiving_number);
  assertEquals(gravado.receiving_items[0].tenant_id, TENANT);
  assertEquals(gravado.receiving_items[0].expected_quantity, 3);
  const trilha = gravado.audit_log[0].metadata as Record<string, unknown>;
  assertEquals([trilha.supplier_id, trilha.notes], [FORNECEDOR, "carga da manha"]);
});

teste("receiving-create: fornecedor desconhecido e 404 e nao grava nada", async () => {
  const res = await chamar({ supplier_id: "44444444-4444-4444-8444-444444444444" });
  assertEquals(res.status, 404);
  await res.body?.cancel();
  assertEquals(gravado, {});
});

teste("receiving-create: carga sem itens e 422 e nao grava nada", async () => {
  const res = await chamar({ items: [] });
  assertEquals(res.status, 422);
  await res.body?.cancel();
  assertEquals(gravado, {});
});
