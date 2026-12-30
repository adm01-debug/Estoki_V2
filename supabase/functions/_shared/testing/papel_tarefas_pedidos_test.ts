/**
 * Funcoes de servidor que criam tarefa, onda, pedido ou ajuste exigem papel: sessao valida sem papel
 * leva 403 antes de qualquer leitura ou escrita; operador, supervisor e administrador seguem.
 * Supabase falso em `fetch`; nenhuma rede sai daqui.
 */
import { assertEquals } from "std/assert";
import { type FuncaoServida, servir } from "./contract.ts";

// Host ficticio: nenhum DNS resolve `.invalid`. O prefixo fica em constante propria para o
// CodeQL nao ler a concatenacao como URL montada a partir de entrada arbitraria.
const BANCO = ["http://banco", "teste", "invalid"].join(".");
const UUID = "550e8400-e29b-41d4-a716-446655440000";
const UNIDADE = "11111111-1111-4111-8111-111111111111";

async function chamar(funcao: string, corpo: unknown, papeis: string[]) {
  Deno.env.set("SUPABASE_URL", BANCO);
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "chave-de-teste");
  Deno.env.set("SUPABASE_ANON_KEY", "chave-publica-de-teste");
  const tabelas: string[] = [];
  const original = globalThis.fetch;
  const json = (dado: unknown) =>
    new Response(JSON.stringify(dado), { headers: { "Content-Type": "application/json" } });
  globalThis.fetch = (async (entrada: string | URL | Request, init: RequestInit = {}) => {
    const pedido = entrada instanceof Request ? entrada : new Request(entrada, init);
    if (!pedido.url.startsWith(BANCO)) return original(entrada, init);
    const caminho = new URL(pedido.url).pathname;
    if (caminho.endsWith("/auth/v1/user")) return json({ id: UUID, aud: "authenticated" });
    if (caminho.endsWith("/rpc/effective_tenant_id")) return json(UNIDADE);
    if (caminho.endsWith("/user_roles")) return json(papeis.map((role) => ({ role })));
    tabelas.push(caminho.split("/").pop() ?? "");
    return json([]);
  }) as typeof fetch;

  let fn: FuncaoServida | undefined;
  try {
    fn = await servir(`../../${funcao}/index.ts`);
    const res = await fn.post(corpo, { Authorization: "Bearer sessao-de-teste" });
    await res.body?.cancel();
    return { status: res.status, tabelas };
  } finally {
    await fn?.parar();
    globalThis.fetch = original;
  }
}

const CORPOS: Record<string, unknown> = {
  "inventory-reserve": { produto_id: UUID, quantidade: 1 },
  "wave-planning": { limite: 10 },
  "wave-release": { wave_id: UUID },
  "create-sales-order": {
    cliente_nome: "Cliente",
    itens: [{ produto_id: UUID, quantidade: 1 }],
  },
  "adjust-inventory": {
    produto_id: UUID,
    posicao_id: UUID,
    quantidade_nova: 1,
    motivo: "contagem",
  },
};
const opcoes = { sanitizeOps: false, sanitizeResources: false };

for (const [funcao, corpo] of Object.entries(CORPOS)) {
  Deno.test(`${funcao}: conta sem papel leva 403 e nao toca em nada`, opcoes, async () => {
    const { status, tabelas } = await chamar(funcao, corpo, []);
    assertEquals(status, 403);
    assertEquals(tabelas, []);
  });

  for (const papel of ["operador", "supervisor", "admin"]) {
    Deno.test(`${funcao}: ${papel} segue trabalhando`, opcoes, async () => {
      const { status, tabelas } = await chamar(funcao, corpo, [papel]);
      assertEquals(status !== 401 && status !== 403, true);
      assertEquals(tabelas.length > 0, true);
    });
  }
}
