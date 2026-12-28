/**
 * Envio ligado ao pedido (lote 7): o envio leva a unidade do pedido, e o pedido so vira "enviado"
 * quando o envio foi gravado. PostgREST falso em `fetch`; nenhuma rede sai daqui.
 */
import { assertEquals } from "std/assert";
import { type FuncaoServida, servir } from "./contract.ts";

const PEDIDO = "550e8400-e29b-41d4-a716-446655440000";
const UNIDADE = "11111111-1111-4111-8111-111111111111";
const CHAVE = "chave-de-teste";
const BANCO = "http://banco.teste.invalid";

interface Chamada {
  metodo: string;
  tabela: string;
  // deno-lint-ignore no-explicit-any
  corpo: any;
}

async function comBancoFalso(
  opcoes: { envioFalha?: boolean; semPedido?: boolean },
  modulo: string,
  corpo: unknown,
): Promise<{ status: number; chamadas: Chamada[] }> {
  Deno.env.set("SUPABASE_URL", BANCO);
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", CHAVE);
  const chamadas: Chamada[] = [];
  const original = globalThis.fetch;
  const json = (dado: unknown, status = 200) =>
    new Response(JSON.stringify(dado), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  globalThis.fetch = (async (entrada: string | URL | Request, init: RequestInit = {}) => {
    const pedido = entrada instanceof Request ? entrada : new Request(entrada, init);
    if (!pedido.url.startsWith(`${BANCO}/`)) return original(entrada, init);
    const tabela = new URL(pedido.url).pathname.split("/").pop() ?? "";
    const texto = pedido.method === "GET" ? "" : await pedido.text();
    const chamada = { metodo: pedido.method, tabela, corpo: texto ? JSON.parse(texto) : null };
    chamadas.push(chamada);
    if (tabela === "orders" && chamada.metodo === "GET") {
      const linha = { id: PEDIDO, codigo: "P1", cliente_nome: "Cliente", tenant_id: UNIDADE };
      return json(opcoes.semPedido ? [] : [linha]);
    }
    if (tabela === "shipments") {
      return opcoes.envioFalha
        ? json({ code: "23502", message: "null value in column" }, 400)
        : json({ id: "e1", ...chamada.corpo }, 201);
    }
    return json([]);
  }) as typeof fetch;

  let fn: FuncaoServida | undefined;
  try {
    fn = await servir(modulo);
    const res = await fn.post(corpo, { Authorization: `Bearer ${CHAVE}` });
    await res.body?.cancel();
    return { status: res.status, chamadas };
  } finally {
    await fn?.parar();
    globalThis.fetch = original;
  }
}

const CASOS = [
  {
    modulo: "../../create-shipment/index.ts",
    corpo: { orderId: PEDIDO, carrier: "correios", trackingNumber: "BR123456789" },
  },
  {
    modulo: "../../shipping-label/index.ts",
    corpo: { order_id: PEDIDO, carrier_id: "7c9e6679-7425-40de-944b-e07fc1f90ae7" },
  },
];

for (const { modulo, corpo } of CASOS) {
  const nome = modulo.split("/")[2];
  const opcoes = { sanitizeOps: false, sanitizeResources: false };

  Deno.test(`${nome}: grava o envio na unidade do pedido e marca enviado`, opcoes, async () => {
    const { status, chamadas } = await comBancoFalso({}, modulo, corpo);
    assertEquals(status, 200);
    assertEquals(chamadas.find((c) => c.tabela === "shipments")?.corpo.tenant_id, UNIDADE);
    assertEquals(chamadas.find((c) => c.metodo === "PATCH")?.corpo.status, "enviado");
  });

  Deno.test(`${nome}: envio que nao gravou nao marca o pedido`, opcoes, async () => {
    const { status, chamadas } = await comBancoFalso({ envioFalha: true }, modulo, corpo);
    assertEquals(status >= 400, true);
    assertEquals(chamadas.some((c) => c.metodo === "PATCH"), false);
  });

  Deno.test(`${nome}: pedido inexistente nao cria envio`, opcoes, async () => {
    const { status, chamadas } = await comBancoFalso({ semPedido: true }, modulo, corpo);
    assertEquals(status, 404);
    assertEquals(chamadas.some((c) => c.tabela === "shipments"), false);
  });
}
