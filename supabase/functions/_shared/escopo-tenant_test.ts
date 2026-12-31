/**
 * Isolamento entre tenants nas edges que consultam com `service_role` (ignora RLS).
 *
 * Roda o handler real de cada funcao com um PostgREST falso no lugar do `fetch`: o falso aplica
 * os filtros `coluna=eq.valor` da URL, entao linha de outro tenant so aparece se a funcao
 * esquecer o filtro. Sem rede.
 */
import { assert, assertEquals } from "std/assert";

import { clienteDoTenant, escopoDeTenant } from "./escopo-tenant.ts";

const URL_BASE = "https://projeto.supabase.co";
const SERVICE = "chave-service-role";
const MEU = "11111111-1111-4111-8111-111111111111";
const OUTRO = "22222222-2222-4222-8222-222222222222";
const USUARIO = "33333333-3333-4333-8333-333333333333";
const ID = "44444444-4444-4444-8444-444444444444";

Deno.env.set("SUPABASE_URL", URL_BASE);
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE);
Deno.env.set("SUPABASE_ANON_KEY", "chave-anon");

type Linha = Record<string, unknown>;
interface Chamada {
  metodo: string;
  alvo: string;
  filtros: URLSearchParams;
  corpo: string;
}
interface Cenario {
  papeis: string[];
  tenantPadrao: string;
  tabelas: Record<string, Linha[]>;
}

let cenario: Cenario = { papeis: [], tenantPadrao: MEU, tabelas: {} };
let chamadas: Chamada[] = [];

const json = (corpo: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

// Instalado antes de importar as funcoes: o supabase-js guarda a referencia do `fetch`.
globalThis.fetch = async (entrada: string | URL | Request, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  if (url.pathname === "/auth/v1/user") return json({ id: USUARIO, aud: "authenticated" });
  if (url.pathname === "/rest/v1/rpc/effective_tenant_id") return json(MEU);
  if (url.pathname === "/rest/v1/rpc/default_tenant_id") return json(cenario.tenantPadrao);
  if (url.pathname === "/rest/v1/user_roles") return json(cenario.papeis.map((role) => ({ role })));

  const alvo = url.pathname.replace("/rest/v1/", "");
  const corpo = req.method === "GET" || req.method === "HEAD" ? "" : await req.text();
  chamadas.push({ metodo: req.method, alvo, filtros: url.searchParams, corpo });

  const linhas = (cenario.tabelas[alvo] ?? []).filter((linha) =>
    [...url.searchParams].every(([coluna, filtro]) =>
      !filtro.startsWith("eq.") || String(linha[coluna]) === filtro.slice(3)
    )
  );
  if (req.method === "HEAD") {
    return new Response(null, { headers: { "Content-Range": `0-0/${linhas.length}` } });
  }
  const devolve = req.method === "GET" ? linhas : [{ id: ID, ...linhas[0] }];
  if (req.headers.get("accept")?.includes("pgrst.object")) {
    return devolve.length ? json(devolve[0]) : json({ code: "PGRST116", message: "0 rows" }, 406);
  }
  return json(devolve);
};

type Handler = (req: Request) => Promise<Response>;

const carregadas = new Map<string, Handler>();

/** Importa a funcao uma vez e guarda o handler que ela entregou ao `Deno.serve`. */
async function carregar(nome: string): Promise<Handler> {
  const pronta = carregadas.get(nome);
  if (pronta) return pronta;
  const original = Deno.serve;
  let handler: Handler | undefined;
  // deno-lint-ignore no-explicit-any
  (Deno as any).serve = (h: Handler) => {
    handler = h;
    return {};
  };
  try {
    await import(`../${nome}/index.ts`);
  } finally {
    // deno-lint-ignore no-explicit-any
    (Deno as any).serve = original;
  }
  assert(handler, `${nome} nao registrou handler`);
  carregadas.set(nome, handler);
  return handler;
}

async function chamar(
  nome: string,
  corpo: unknown,
  opts: Partial<Cenario> & { interno?: boolean } = {},
): Promise<{ status: number; json: Record<string, unknown> }> {
  const handler = await carregar(nome);
  cenario = { papeis: ["admin"], tenantPadrao: MEU, tabelas: {}, ...opts };
  chamadas = [];
  const res = await handler(
    new Request(`${URL_BASE}/functions/v1/${nome}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.interno ? SERVICE : "jwt-do-usuario"}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(corpo),
    }),
  );
  return { status: res.status, json: await res.json() };
}

const escritas = () => chamadas.filter((c) => c.metodo !== "GET" && c.metodo !== "HEAD");
const semFiltroDeTenant = (alvos: string[]) =>
  chamadas.filter((c) => alvos.includes(c.alvo) && c.filtros.get("tenant_id") !== `eq.${MEU}`);

// O auth-js do supabase-js liga um timer por client; nao ha o que aguardar no teste.
const teste = (nome: string, fn: () => Promise<void>) =>
  Deno.test({ name: nome, fn, sanitizeOps: false, sanitizeResources: false });

teste("escopoDeTenant: interno nao filtra, sem tenant recusa, falha vira 503", async () => {
  const req = (token: string) =>
    new Request(URL_BASE, { headers: { Authorization: `Bearer ${token}` } });
  assertEquals(await escopoDeTenant(req(SERVICE), () => Promise.resolve(MEU)), null);
  assertEquals(await escopoDeTenant(req("jwt"), () => Promise.resolve(MEU)), MEU);
  const semTenant = await escopoDeTenant(req("jwt"), () => Promise.resolve(null));
  assert(semTenant instanceof Response);
  assertEquals(semTenant.status, 403);
  const falha = await escopoDeTenant(req("jwt"), () => Promise.reject(new Error("rede")));
  assert(falha instanceof Response);
  assertEquals(falha.status, 503);
});

teste("check-reorder: usuario nao recebe produto de outro tenant; interno ve todos", async () => {
  const tabelas = {
    produtos: [
      { id: "a", sku: "A", ponto_pedido: 5, tenant_id: MEU },
      { id: "b", sku: "B", ponto_pedido: 5, tenant_id: OUTRO },
    ],
  };
  const usuario = await chamar("check-reorder", {}, { tabelas });
  assertEquals(usuario.json.alerts, 1);
  assertEquals(semFiltroDeTenant(["produtos", "regras_ponto_pedido", "estoque_posicao"]), []);

  const interno = await chamar("check-reorder", {}, { tabelas, interno: true });
  assertEquals(interno.json.alerts, 2);
});

teste("cancel-order: pedido de outro tenant e 404 sem escrita", async () => {
  const tabelas = { orders: [{ id: ID, status: "pendente", tenant_id: OUTRO }] };
  const res = await chamar("cancel-order", { orderId: ID, reason: "teste" }, { tabelas });
  assertEquals(res.status, 404);
  assertEquals(escritas(), []);
});

teste("cancel-order: operador nao cancela (mesma regra da RLS)", async () => {
  const res = await chamar("cancel-order", { orderId: ID, reason: "teste" }, {
    papeis: ["operador"],
  });
  assertEquals(res.status, 403);
  assertEquals(escritas(), []);
});

teste("carrier-label: envio de outro tenant e 404 sem escrita", async () => {
  const res = await chamar(
    "carrier-label",
    { shipment_id: ID, carrier: "correios", sender: {}, recipient: {}, packages: [{}] },
    { tabelas: { shipments: [{ id: ID, tracking_number: "BR1", tenant_id: OUTRO }] } },
  );
  assertEquals(res.status, 404);
  assertEquals(escritas(), []);
});

const AJUSTE = { produto_id: ID, posicao_id: ID, quantidade_nova: 3, motivo: "correcao" };

teste("adjust-inventory: produto de outro tenant e 404 sem escrita", async () => {
  const res = await chamar("adjust-inventory", AJUSTE, {
    tabelas: { produtos: [{ id: ID, tenant_id: OUTRO }] },
  });
  assertEquals(res.status, 404);
  assertEquals(escritas(), []);
});

teste("adjust-inventory: lote de outro tenant e 404 sem escrita", async () => {
  const res = await chamar("adjust-inventory", { ...AJUSTE, lote_id: ID }, {
    tabelas: {
      produtos: [{ id: ID, tenant_id: MEU }],
      posicoes_estoque: [{ id: ID, tenant_id: MEU }],
      lotes: [{ id: ID, produto_id: ID, tenant_id: OUTRO }],
    },
  });
  assertEquals(res.status, 404);
  assertEquals(escritas(), []);
});

teste("adjust-inventory: grava com tenant_id e sem a coluna gerada `diferenca`", async () => {
  const res = await chamar("adjust-inventory", AJUSTE, {
    tabelas: {
      produtos: [{ id: ID, tenant_id: MEU }],
      posicoes_estoque: [{ id: ID, tenant_id: MEU }],
    },
  });
  assertEquals(res.status, 200);
  const corpo = JSON.parse(escritas()[0].corpo);
  assertEquals(corpo.tenant_id, MEU);
  assertEquals("diferenca" in corpo, false);
});

teste("adjust-inventory: lote em dois enderecos compara com o do pedido, nao com o total", async () => {
  const res = await chamar("adjust-inventory", { ...AJUSTE, lote_id: ID, quantidade_nova: 55 }, {
    tabelas: {
      produtos: [{ id: ID, tenant_id: MEU }],
      posicoes_estoque: [{ id: ID, tenant_id: MEU }],
      lotes: [{ id: ID, produto_id: ID, tenant_id: MEU, quantidade_atual: 100 }],
      estoque_posicao: [
        { produto_id: ID, posicao_id: ID, lote_id: ID, tenant_id: MEU, quantidade: 60 },
        { produto_id: ID, posicao_id: OUTRO, lote_id: ID, tenant_id: MEU, quantidade: 40 },
      ],
    },
  });
  assertEquals(res.status, 200);
  const corpo = JSON.parse(escritas()[0].corpo);
  assertEquals([corpo.quantidade_anterior, corpo.quantidade_nova], [60, 55]);
});

teste("cycle-count: ciclo de outro tenant e 404 sem escrita", async () => {
  const res = await chamar(
    "cycle-count",
    { cycleId: ID, items: [{ productId: ID, counted: 1 }] },
    { tabelas: { inventario_ciclos: [{ id: ID, tenant_id: OUTRO }] } },
  );
  assertEquals(res.status, 404);
  assertEquals(escritas(), []);
});

teste("cycle-count: produto de outro tenant vira nao_encontrado, sem contagem", async () => {
  const res = await chamar(
    "cycle-count",
    { cycleId: ID, items: [{ productId: ID, counted: 1 }] },
    {
      tabelas: {
        inventario_ciclos: [{ id: ID, tenant_id: MEU }],
        produtos: [{ id: ID, tenant_id: OUTRO }],
      },
    },
  );
  assertEquals(res.status, 200);
  assertEquals(res.json.nao_encontrados, [ID]);
  assertEquals(escritas(), []);
});

teste("create-sales-order: produto de outro tenant e 422 sem pedido", async () => {
  const res = await chamar(
    "create-sales-order",
    { cliente_nome: "Cliente", itens: [{ produto_id: ID, quantidade: 1 }] },
    { tabelas: { produtos: [{ id: ID, tenant_id: OUTRO }] } },
  );
  assertEquals(res.status, 422);
  assertEquals(escritas(), []);
});

const COMPRA = { supplierId: ID, items: [{ quantity: 1, unitPrice: 2 }] };

teste("create-purchase-order: nasce no tenant de quem pede, nao no padrao", async () => {
  const res = await chamar("create-purchase-order", COMPRA, {
    tenantPadrao: OUTRO,
    tabelas: { suppliers: [{ id: ID, tenant_id: MEU }] },
  });
  assertEquals(res.status, 200);
  assertEquals(JSON.parse(escritas()[0].corpo).tenant_id, MEU);
});

teste("create-purchase-order: fornecedor de outro tenant e 404 sem pedido", async () => {
  const res = await chamar("create-purchase-order", COMPRA, {
    tabelas: { suppliers: [{ id: ID, tenant_id: OUTRO }] },
  });
  assertEquals(res.status, 404);
  assertEquals(escritas(), []);
});

teste("audit-log: admin so le a trilha do proprio tenant", async () => {
  const res = await chamar("audit-log", { action: "query", data: {} }, {
    tabelas: { audit_log: [{ id: "a", tenant_id: MEU }, { id: "b", tenant_id: OUTRO }] },
  });
  assertEquals((res.json.logs as unknown[]).length, 1);
});

teste("alerta-divergencia-fornecedor: usuario analisa so o proprio tenant", async () => {
  const lote = { fornecedor: "F", status: "divergencia", tenant_id: OUTRO };
  const res = await chamar("alerta-divergencia-fornecedor", {}, {
    tabelas: { lotes: [lote, lote, lote] },
  });
  assertEquals(res.status, 200);
  assertEquals(res.json.detalhes, []);
  assertEquals(escritas(), []);
});

teste("alert-expiration: usuario so varre lotes do proprio tenant", async () => {
  const res = await chamar("alert-expiration", {});
  assertEquals(res.status, 200);
  assertEquals(semFiltroDeTenant(["lotes"]), []);
});

teste("alert-stock-low: alerta so o proprio tenant e grava tenant_id", async () => {
  const res = await chamar("alert-stock-low", {}, {
    tabelas: {
      produtos: [
        { id: "a", ponto_pedido: 5, tenant_id: MEU },
        { id: "b", ponto_pedido: 5, tenant_id: OUTRO },
      ],
    },
  });
  assertEquals(res.json.alertas_criados, 1);
  assertEquals(JSON.parse(escritas()[0].corpo)[0].tenant_id, MEU);
});

teste("cleanup-sessions: operador nao apaga; admin apaga so o proprio tenant", async () => {
  const operador = await chamar("cleanup-sessions", {}, { papeis: ["operador"] });
  assertEquals(operador.status, 403);
  assertEquals(escritas(), []);

  const linha = { id: ID, lida: true, tenant_id: MEU };
  const admin = await chamar("cleanup-sessions", {}, {
    tabelas: { notificacoes: [linha], rastreamento_historico: [linha] },
  });
  assertEquals(admin.status, 200);
  assertEquals(escritas().length, 2);
  assertEquals(semFiltroDeTenant(["notificacoes", "rastreamento_historico"]), []);
});

teste("cleanup-old-data: admin com sessao apaga so o proprio tenant", async () => {
  const res = await chamar("cleanup-old-data", { days: 30 });
  assertEquals(res.status, 200);
  assertEquals(escritas().length, 3);
  assertEquals(semFiltroDeTenant(["alertas_historico", "notificacoes", "integration_logs"]), []);
});

teste("complete-job: job criado por usuario de outro tenant e 404 sem escrita", async () => {
  const res = await chamar("complete-job", { jobId: ID, status: "completed" }, {
    tabelas: {
      job_queue: [{ id: ID, created_by: USUARIO }],
      tenant_members: [{ user_id: USUARIO, tenant_id: OUTRO }],
    },
  });
  assertEquals(res.status, 404);
  assertEquals(escritas(), []);
});

teste("backup-database: admin de outro tenant nao lista nem gera o dump", async () => {
  for (const corpo of [{}, { acao: "listar" }]) {
    const res = await chamar("backup-database", corpo, { tenantPadrao: OUTRO });
    assertEquals(res.status, 403);
    assertEquals(chamadas, []);
  }
});

teste("calculate-kpis: outro tenant calcula o proprio e nao toma a linha do padrao", async () => {
  const fora = await chamar("calculate-kpis", {}, { tenantPadrao: OUTRO });
  assertEquals(fora.status, 200);
  assertEquals(semFiltroDeTenant(["eventos_triagem", "posicoes_estoque"]), []);
  assertEquals(chamadas.filter((c) => c.alvo === "metricas_operacionais"), []);

  const padrao = await chamar("calculate-kpis", {}, {});
  assertEquals(padrao.status, 200);
  assertEquals(chamadas.filter((c) => c.alvo === "metricas_operacionais").length, 1);
});

teste("backend-health: conta auditoria e alertas so do tenant do admin", async () => {
  const res = await chamar("backend-health", {}, {
    tabelas: {
      audit_log: [{ action: "x", tenant_id: MEU }, { action: "x", tenant_id: OUTRO }],
    },
  });
  assertEquals(res.status, 200);
  assertEquals((res.json.audit as { total_events: number }).total_events, 1);
  assertEquals(semFiltroDeTenant(["audit_log", "alertas_historico"]), []);
});

teste("cache: a chave e prefixada pelo tenant", async () => {
  await chamar("cache", { action: "set", key: "k", value: 1 }, { interno: true });
  const usuario = await chamar("cache", { action: "get", key: "k" });
  assertEquals(usuario.json.hit, false);
});

Deno.test("clienteDoTenant: toda leitura sai filtrada; sem tenant, o client e o original", () => {
  const filtros: unknown[][] = [];
  const cliente = {
    from: (tabela: string) => ({
      select: (...args: unknown[]) => ({
        eq: (coluna: string, valor: string) => {
          filtros.push([tabela, args, coluna, valor]);
          return "consulta";
        },
      }),
    }),
  };
  const opcoes = { count: "exact" };
  assertEquals(clienteDoTenant(cliente, "t1").from("produtos").select("id", opcoes), "consulta");
  assertEquals(filtros, [["produtos", ["id", opcoes], "tenant_id", "t1"]]);
  assertEquals(clienteDoTenant(cliente, null), cliente);
});

const RELATORIOS = [
  "inventory_summary",
  "stock_movement_history",
  "low_stock_report",
  "receiving_performance",
  "shipping_performance",
  "location_utilization",
  "product_abc_analysis",
  "expiry_report",
  "inventory_valuation",
  "kpi_dashboard",
  "picking_performance",
  "supplier_performance",
  "inventory_accuracy",
];
const ESTOQUE_DE_DOIS = {
  produtos: [
    { id: "a", sku: "A", nome: "Caneca", curva_abc: "A", tenant_id: MEU },
    { id: "b", sku: "B", nome: "Alheio", curva_abc: "A", tenant_id: OUTRO },
  ],
  estoque_posicao: [
    { produto_id: "a", quantidade: 7, tenant_id: MEU },
    { produto_id: "b", quantidade: 900, tenant_id: OUTRO },
  ],
};

teste("reports: os 13 relatorios leem so a empresa de quem chamou", async () => {
  for (const report of RELATORIOS) {
    // `tenant_id` no corpo nao vale para quem tem sessao.
    const res = await chamar("reports", { report, tenant_id: OUTRO }, { tabelas: ESTOQUE_DE_DOIS });
    assertEquals([report, res.status], [report, 200]);
    assert(chamadas.length > 0, `${report} nao leu nada`);
    assertEquals(chamadas.filter((c) => c.filtros.get("tenant_id") !== `eq.${MEU}`), []);
  }
});

teste("relatorio agendado: o e-mail sai com os dados da empresa do relatorio", async () => {
  const relatorio = {
    id: ID,
    nome: "Estoque da semana",
    tipo: "estoque",
    frequencia: "semanal",
    destinatarios: ["dono@exemplo.com"],
    ativo: true,
    proximo_envio: null,
    tenant_id: MEU,
  };
  const reports = await carregar("reports");
  const falso = globalThis.fetch;
  let email: { to: string[]; html: string } | undefined;
  globalThis.fetch = async (entrada: string | URL | Request, init?: RequestInit) => {
    const req = new Request(entrada, init);
    if (req.url.endsWith("/functions/v1/reports")) return await reports(req);
    if (req.url.endsWith("/functions/v1/send-email-alert")) {
      email = await req.json();
      return json({ success: true });
    }
    return await falso(req);
  };
  try {
    await chamar("relatorios-agendados-enviar", {}, {
      interno: true,
      tabelas: { ...ESTOQUE_DE_DOIS, relatorios_agendados: [relatorio] },
    });
  } finally {
    globalThis.fetch = falso;
  }
  assertEquals(email?.to, ["dono@exemplo.com"]);
  assert(email?.html.includes('Quantidade total</th><td>7</td>'), email?.html);
  assertEquals(email?.html.includes("Sem dados"), false);
});
