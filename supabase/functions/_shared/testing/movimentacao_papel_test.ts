/**
 * Quem mexe em saldo por funcao de servidor precisa de papel (lote 3): sessao valida sem papel leva 403
 * antes de qualquer leitura ou escrita de estoque. Supabase falso em `fetch`; nenhuma rede sai daqui.
 */
import { assertEquals } from "std/assert";
import { type FuncaoServida, servir } from "./contract.ts";

const BANCO = "http://banco.teste.invalid";
const UUID = "550e8400-e29b-41d4-a716-446655440000";
const UNIDADE = "11111111-1111-4111-8111-111111111111";

async function chamar(modulo: string, corpo: unknown, papeis: string[]) {
  Deno.env.set("SUPABASE_URL", BANCO);
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "chave-de-teste");
  Deno.env.set("SUPABASE_ANON_KEY", "chave-publica-de-teste");
  const tabelas: string[] = [];
  const original = globalThis.fetch;
  const json = (dado: unknown) =>
    new Response(JSON.stringify(dado), { headers: { "Content-Type": "application/json" } });
  globalThis.fetch = (async (entrada: string | URL | Request, init: RequestInit = {}) => {
    const pedido = entrada instanceof Request ? entrada : new Request(entrada, init);
    if (!pedido.url.startsWith(`${BANCO}/`)) return original(entrada, init);
    const caminho = new URL(pedido.url).pathname;
    if (caminho.endsWith("/auth/v1/user")) return json({ id: UUID, aud: "authenticated" });
    if (caminho.endsWith("/rpc/effective_tenant_id")) return json(UNIDADE);
    if (caminho.endsWith("/user_roles")) return json(papeis.map((role) => ({ role })));
    tabelas.push(caminho.split("/").pop() ?? "");
    return json([]);
  }) as typeof fetch;

  let fn: FuncaoServida | undefined;
  try {
    fn = await servir(modulo);
    const res = await fn.post(corpo, { Authorization: "Bearer sessao-de-teste" });
    await res.body?.cancel();
    return { status: res.status, tabelas };
  } finally {
    await fn?.parar();
    globalThis.fetch = original;
  }
}

const CASOS = [
  {
    modulo: "../../stock-movement/index.ts",
    corpo: {
      action: "create_movement",
      data: { produto_id: UUID, to_posicao_id: UUID, type: "entrada", quantity: 5 },
    },
  },
  {
    modulo: "../../picking-confirm/index.ts",
    corpo: {
      pick_list_id: UUID,
      picker_id: UUID,
      items: [{ pick_item_id: UUID, picked_quantity: 1 }],
    },
  },
  {
    modulo: "../../receiving-putaway/index.ts",
    corpo: {
      receiving_id: UUID,
      items: [{ receiving_item_id: UUID, location_id: UUID, quantity: 1 }],
    },
  },
];

for (const { modulo, corpo } of CASOS) {
  const nome = modulo.split("/")[2];
  const opcoes = { sanitizeOps: false, sanitizeResources: false };

  Deno.test(`${nome}: conta sem papel leva 403 e nao toca em nada`, opcoes, async () => {
    const { status, tabelas } = await chamar(modulo, corpo, []);
    assertEquals(status, 403);
    assertEquals(tabelas, []);
  });

  Deno.test(`${nome}: operador passa da guarda`, opcoes, async () => {
    const { status, tabelas } = await chamar(modulo, corpo, ["operador"]);
    assertEquals(status !== 401 && status !== 403, true);
    assertEquals(tabelas.length > 0, true);
  });
}
