/** Produto com alerta de estoque baixo em aberto nao ganha outra linha. PostgREST falso, sem rede. */
import { assertEquals } from "std/assert";

const BASE = "https://projeto.supabase.co";
const SERVICE = "chave-service-role";
const TENANT = "11111111-1111-4111-8111-111111111111";

Deno.env.set("SUPABASE_URL", BASE);
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE);
Deno.env.set("SUPABASE_ANON_KEY", "chave-anon");

let alertas: { product_id: string; type: string; status: string }[] = [];
let gravados: { product_id: string; tenant_id: string }[] = [];

const json = (corpo: unknown) =>
  new Response(JSON.stringify(corpo), { headers: { "Content-Type": "application/json" } });

// Antes do import: o supabase-js guarda a referencia do `fetch`.
globalThis.fetch = async (entrada: string | URL | Request, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  const tabela = url.pathname.replace("/rest/v1/", "");
  if (req.method === "POST") {
    gravados.push(...await req.json());
    return json([]);
  }
  if (tabela === "produtos") {
    return json(
      ["a", "b"].map((id) => ({ id, sku: id, nome: id, ponto_pedido: 5, tenant_id: TENANT })),
    );
  }
  if (tabela !== "stock_alerts") return json([]);
  const situacoes = (url.searchParams.get("status") ?? "").replace(/^in\.\(|\)$/g, "").split(",");
  return json(
    alertas.filter((a) =>
      `eq.${a.type}` === url.searchParams.get("type") && situacoes.includes(a.status)
    ),
  );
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

async function rodar(abertos: typeof alertas) {
  alertas = abertos;
  gravados = [];
  const res = await handler(
    new Request(`${BASE}/functions/v1/alert-stock-low`, {
      method: "POST",
      headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
      body: "{}",
    }),
  );
  assertEquals(res.status, 200);
  return gravados.map((g) => g.product_id);
}

// O auth-js liga um timer por client; nao ha o que aguardar no teste.
const teste = (nome: string, fn: () => Promise<void>) =>
  Deno.test({ name: nome, fn, sanitizeOps: false, sanitizeResources: false });

teste("alert-stock-low: sem alerta aberto, todos os produtos baixos sao avisados", async () => {
  assertEquals(await rodar([]), ["a", "b"]);
});

teste("alert-stock-low: alerta aberto (open ou active) nao se repete", async () => {
  assertEquals(await rodar([{ product_id: "a", type: "stock_low", status: "active" }]), ["b"]);
  assertEquals(await rodar([{ product_id: "b", type: "stock_low", status: "open" }]), ["a"]);
});

teste("alert-stock-low: alerta resolvido ou de outro tipo nao segura o novo aviso", async () => {
  assertEquals(
    await rodar([
      { product_id: "a", type: "stock_low", status: "resolved" },
      { product_id: "b", type: "expiration", status: "active" },
    ]),
    ["a", "b"],
  );
});
