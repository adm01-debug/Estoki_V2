import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";

// A rotina inteira roda aqui, com o catalogo (Gifts) e o Estoki simulados na rede: a origem responde como o PostgREST
// (filtros, ordem e limite da propria URL) e o destino guarda o que a rotina grava.
type Linha = Record<string, unknown>;
const ID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const T0 = "2026-12-01T10:00:00.123456+00:00";

function compara(a: unknown, b: unknown): number {
  const data = (v: unknown) => typeof v === "string" && /^\d{4}-\d\d-\d\dT/.test(v);
  if (data(a) && data(b)) {
    const d = Date.parse(a as string) - Date.parse(b as string);
    if (d !== 0) return d;
  }
  return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
}

/** Le uma tabela da origem com os filtros da URL. Filtro desconhecido derruba o teste. */
function postgrest(linhas: Linha[], url: URL): Linha[] {
  let r = [...linhas];
  let limite = 1000; // teto do PostgREST
  for (const [k, v] of url.searchParams) {
    if (k === "select") continue;
    else if (k === "limit") limite = Math.min(Number(v), 1000);
    else if (k === "order") {
      const cols = v.split(",").map((c) => c.replace(".asc", ""));
      r.sort((a, b) => cols.map((c) => compara(a[c], b[c])).find((x) => x !== 0) ?? 0);
    } else if (k === "or") {
      const m = v.match(/^\(updated_at\.gt\."([^"]+)",and\(updated_at\.eq\."\1",(\w+)\.gt\."(.*)"\)\)$/);
      if (!m) throw new Error(`or que o teste nao conhece: ${v}`);
      const chave = m[3].replace(/\\(.)/g, "$1");
      r = r.filter((l) => compara(l.updated_at, m[1]) > 0 || (compara(l.updated_at, m[1]) === 0 && String(l[m[2]]) > chave));
    } else if (v === "not.is.null") r = r.filter((l) => l[k] !== null);
    else if (v.startsWith("gte.")) r = r.filter((l) => compara(l[k], v.slice(4)) >= 0);
    else if (v.startsWith("gt.")) r = r.filter((l) => compara(l[k], v.slice(3)) > 0);
    else if (v.startsWith("in.(")) {
      const ids = new Set(v.slice(4, -1).split(","));
      r = r.filter((l) => ids.has(String(l[k])));
    } else throw new Error(`filtro que o teste nao conhece: ${k}=${v}`);
  }
  return r.slice(0, limite);
}

function cenario(produtos: number, porProduto: number) {
  const agora = { valor: Date.parse("2026-12-29T12:00:00Z") };
  const data = () => new Date(agora.valor).toISOString().replace("Z", "+00:00");
  const products = new Map<string, Linha>();
  const physical = new Map<string, Linha>();
  const variants = new Map<string, Linha>();
  for (let p = 0; p < produtos; p++) {
    products.set(ID(p), { id: ID(p), name: `Produto ${p}`, description: "d", ean: null, gtin: null, is_active: true, deleted_at: null, updated_at: T0 });
    physical.set(ID(p), { product_id: ID(p), weight_g: 100, length_cm: 10, width_cm: 10, height_cm: 10, box_volume_cm3: null, updated_at: T0 });
    for (let v = 0; v < porProduto; v++) {
      const sku = `S${String(p).padStart(4, "0")}-${v}`;
      variants.set(sku, { sku, product_id: ID(p), is_active: true, color_name: null, size_code: null, last_sync_supplier_id: null, updated_at: T0 });
    }
  }
  const estoki = new Map<string, Linha>();
  let estado: Linha | null = null;
  const rede = { falharNaGravacao: 0, gravadas: 0, maiorUrl: 0 };
  const json = (corpo: unknown, status = 200) =>
    new Response(status === 204 ? null : JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

  const responder = async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const tabela = url.pathname.split("/").pop()!;
    if (url.host === "gifts.local") {
      rede.maiorUrl = Math.max(rede.maiorUrl, req.url.length);
      if (tabela === "suppliers") return json([]);
      if (tabela === "products") return json(postgrest([...products.values()], url));
      if (tabela === "product_physical") return json(postgrest([...physical.values()], url).map((l) => ({ id: l.product_id, updated_at: l.updated_at })));
      if (tabela === "product_variants") {
        return json(postgrest([...variants.values()], url).map((l) => ({
          ...l, products: { ...products.get(l.product_id as string), product_physical: physical.get(l.product_id as string) ?? null },
        })));
      }
    }
    if (tabela === "default_tenant_id") return json("t1");
    if (tabela === "produtos_sync_estado") {
      if (req.method === "GET") return json(estado ? [estado] : []);
      estado = { ...(estado ?? {}), ...((await req.json()) as Linha) };
      return json(null, 201);
    }
    if (tabela === "produtos") {
      if (req.method === "GET") return json([]);
      const corpo = await req.json();
      if (req.method === "POST") {
        if (rede.falharNaGravacao && --rede.falharNaGravacao === 0) return json({ message: "queda simulada" }, 400);
        for (const l of corpo as Linha[]) estoki.set(l.sku as string, { ativo: true, ...(estoki.get(l.sku as string) ?? {}), ...l });
        rede.gravadas += corpo.length;
        return json(null, 201);
      }
      const skus = url.searchParams.get("sku")!.slice(4, -1).split(",").map((s) => s.replace(/^"|"$/g, ""));
      for (const s of skus) if (estoki.has(s)) estoki.set(s, { ...estoki.get(s)!, ...corpo });
      return json(null, 204);
    }
    throw new Error(`rede que o teste nao conhece: ${req.method} ${req.url}`);
  };
  return { agora, data, products, physical, variants, estoki, rede, responder, estado: () => estado as Linha & { ultimo_resultado: Linha } };
}

// deno-lint-ignore no-explicit-any
let handler: any;
async function rodar(c: ReturnType<typeof cenario>, corpo: Linha = { modo: "incremental", limite: 5000 }) {
  Deno.env.set("SUPABASE_URL", "http://estoki.local");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "chave");
  Deno.env.set("SUPABASE_ANON_KEY", "chave");
  Deno.env.set("SRC_SUPABASE_URL", "http://gifts.local");
  Deno.env.set("SRC_SERVICE_KEY", "chave");
  Deno.env.set("CRON_SECRET", "segredo-do-cron");
  const [rede, serve] = [globalThis.fetch, Deno.serve];
  const DataReal = Date;
  globalThis.fetch = ((e: RequestInfo | URL, i?: RequestInit) => c.responder(new Request(e, i))) as typeof fetch;
  // O relogio da rotina anda com o do cenario: passada da semana e releitura dependem dele.
  globalThis.Date = class extends DataReal {
    // deno-lint-ignore no-explicit-any
    constructor(...a: any[]) { a.length ? super(...(a as [number])) : super(c.agora.valor); }
    static override now() { return c.agora.valor; }
  } as DateConstructor;
  try {
    if (!handler) {
      // deno-lint-ignore no-explicit-any
      (Deno as any).serve = (h: unknown) => { handler = h; };
      await import("./index.ts");
    }
    const r: Response = await handler(new Request("http://x/produtos-sync", {
      method: "POST", headers: { "x-cron-secret": "segredo-do-cron", "Content-Type": "application/json" }, body: JSON.stringify(corpo),
    }));
    return { status: r.status, ...(await r.json()) };
  } finally {
    globalThis.fetch = rede;
    globalThis.Date = DataReal;
    // deno-lint-ignore no-explicit-any
    (Deno as any).serve = serve;
  }
}
const passa = (c: ReturnType<typeof cenario>, minutos: number) => { c.agora.valor += minutos * 60_000; };
const opcoes = { sanitizeOps: false, sanitizeResources: false };

Deno.test({ name: "produtos-sync: a mudanca no produto ou nas medidas chega, sem a variacao mudar", ...opcoes, fn: async () => {
  const c = cenario(40, 3);
  assertEquals(!!(await rodar(c)).em_dia_desde, true);
  assertEquals(c.estoki.size, 120);

  passa(c, 30);
  Object.assign(c.products.get(ID(7))!, { name: "Nome novo", description: "outra", updated_at: c.data() });
  Object.assign(c.physical.get(ID(9))!, { weight_g: 250, updated_at: c.data() });
  passa(c, 30);
  c.rede.gravadas = 0;
  const r = await rodar(c);
  assertEquals([r.status, r.replicados, !!r.em_dia_desde], [200, 6, true]);
  assertEquals(["S0007-0", "S0007-2"].map((s) => [c.estoki.get(s)!.nome, c.estoki.get(s)!.descricao]), [["Nome novo", "outra"], ["Nome novo", "outra"]]);
  assertEquals(c.estoki.get("S0009-1")!.peso_unitario, 0.25);
  assertEquals(c.estoki.get("S0010-1")!.peso_unitario, 0.1);
}});

Deno.test({ name: "produtos-sync: a passada da semana continua de onde parou e pega o que nenhuma data mostrou", ...opcoes, fn: async () => {
  const c = cenario(500, 5);
  let r = await rodar(c, { modo: "incremental", limite: 900 });
  for (let i = 0; i < 20 && !(r.completa?.terminada_em && r.em_dia_desde); i++) { passa(c, 30); r = await rodar(c, { modo: "incremental", limite: 900 }); }
  assertEquals([c.estoki.size, !!r.em_dia_desde, !!r.completa.terminada_em], [2500, true, true]);

  // Mudou sem mexer em data nenhuma.
  c.products.get(ID(499))!.name = "So a passada ve";
  passa(c, 30);
  await rodar(c, { modo: "incremental", limite: 900 });
  assertEquals(c.estoki.get("S0499-4")!.nome, "Produto 499");
  passa(c, 7 * 24 * 60);
  const vezes: number[] = [];
  do { r = await rodar(c, { modo: "incremental", limite: 900 }); vezes.push(r.processados); passa(c, 30); } while (!r.completa.terminada_em);
  assertEquals(vezes, [900, 900, 700]);
  assertEquals(c.estoki.get("S0499-4")!.nome, "So a passada ve");
}});

Deno.test({ name: "produtos-sync: banco que so tinha o cursor da variacao se acerta na primeira passada completa", ...opcoes, fn: async () => {
  const c = cenario(30, 2);
  await rodar(c);
  // Como a versao anterior deixava o estado.
  const e = c.estado();
  e.ultimo_resultado = { modo: "incremental", paginas: 1, processados: 0 };
  c.products.get(ID(3))!.name = "Velho aqui ha semanas";
  c.rede.gravadas = 0;
  passa(c, 30);
  const r = await rodar(c);
  assertEquals([c.rede.gravadas, !!r.em_dia_desde, !!r.completa.terminada_em], [60, true, true]);
  assertEquals(c.estoki.get("S0003-0")!.nome, "Velho aqui ha semanas");
}});

Deno.test({ name: "produtos-sync: situacao do catalogo e so informacao", ...opcoes, fn: async () => {
  const c = cenario(4, 2);
  c.variants.get("S0003-1")!.is_active = false; // nunca existiu aqui
  await rodar(c);
  assertEquals([c.estoki.size, c.estoki.has("S0003-1")], [7, false]);
  assertEquals([...c.estoki.values()].every((l) => l.ativo_origem === true), true);

  passa(c, 60);
  Object.assign(c.variants.get("S0000-0")!, { is_active: false, updated_at: c.data() });
  Object.assign(c.products.get(ID(1))!, { is_active: false, updated_at: c.data() });
  Object.assign(c.products.get(ID(2))!, { deleted_at: c.data(), updated_at: c.data() });
  passa(c, 30);
  await rodar(c);
  const situacao = Object.fromEntries([...c.estoki].map(([s, l]) => [s, [l.ativo, l.ativo_origem]]));
  assertEquals(situacao, {
    "S0000-0": [true, false], "S0000-1": [true, true], "S0001-0": [true, false], "S0001-1": [true, false],
    "S0002-0": [true, false], "S0002-1": [true, false], "S0003-0": [true, true],
  });
  passa(c, 60);
  Object.assign(c.variants.get("S0000-0")!, { is_active: true, updated_at: c.data() });
  passa(c, 30);
  await rodar(c);
  assertEquals(c.estoki.get("S0000-0")!.ativo_origem, true);
}});

Deno.test({ name: "produtos-sync: queda no meio repete so a pagina que falhou", ...opcoes, fn: async () => {
  const c = cenario(300, 5);
  c.rede.falharNaGravacao = 5; // 3 lotes por pagina de 500: cai na segunda pagina
  assertEquals((await rodar(c)).status, 500);
  assertEquals(c.estado().origem_sku, "S0099-4");
  passa(c, 30);
  const r = await rodar(c);
  assertEquals([r.status, !!r.em_dia_desde, c.estoki.size], [200, true, 1500]);
}});

Deno.test({ name: "produtos-sync: mudanca em massa maior que o limite anda ate o fim e nao perde ninguem", ...opcoes, fn: async () => {
  const c = cenario(400, 4);
  await rodar(c);
  passa(c, 60);
  for (const p of c.products.values()) Object.assign(p, { name: `${p.name} v2`, updated_at: c.data() });
  let r;
  let vezes = 0;
  do { passa(c, 30); r = await rodar(c, { modo: "incremental", limite: 700 }); vezes++; } while (!r.em_dia_desde && vezes < 10);
  assertEquals([!!r.em_dia_desde, vezes <= 4], [true, true]);
  assertEquals([...c.estoki.values()].filter((l) => !String(l.nome).endsWith("v2")).length, 0);
  assertEquals(c.rede.maiorUrl < 15000, true);
}});

Deno.test({ name: "produtos-sync: alteracao que terminou depois da leitura, com hora anterior, nao se perde", ...opcoes, fn: async () => {
  const c = cenario(20, 2);
  const comecou = c.data();
  passa(c, 4);
  Object.assign(c.products.get(ID(5))!, { name: "Rapida", updated_at: c.data() });
  await rodar(c);
  // A alteracao lenta comecou antes da rapida e so aparece agora.
  Object.assign(c.products.get(ID(6))!, { name: "Lenta", updated_at: comecou });
  passa(c, 30);
  await rodar(c);
  assertEquals([c.estoki.get("S0005-0")!.nome, c.estoki.get("S0006-0")!.nome], ["Rapida", "Lenta"]);
  // Sem novidade, nada e relido para sempre.
  passa(c, 30);
  await rodar(c);
  passa(c, 30);
  assertEquals((await rodar(c)).processados, 0);
}});

Deno.test("produtos-sync: volume arredonda no centimetro cubico, e o cursor aguenta sku com pontuacao", async () => {
  const { calcularVolume, depoisDoCursor, cursorAvancou } = await import("./index.ts");
  const v = (l: number, w: number, h: number) => calcularVolume({ weight_g: null, length_cm: l, width_cm: w, height_cm: h, box_volume_cm3: null });
  assertEquals([v(6.5, 6.5, 6), v(11.5, 11.5, 30), v(12.7, 42.5, 30), v(10, 10, 10)], [0.000254, 0.003968, 0.016193, 0.001]);
  assertEquals(calcularVolume({ weight_g: null, length_cm: null, width_cm: 1, height_cm: 1, box_volume_cm3: 1500 }), 0.0015);
  assertEquals(calcularVolume(null), null);
  assertEquals(new URLSearchParams(depoisDoCursor({ atualizadoAte: T0, chave: 'A,"1)' }, "sku")[1]).get("or"),
    `(updated_at.gt."${T0}",and(updated_at.eq."${T0}",sku.gt."A,\\"1)"))`);
  assertEquals(cursorAvancou({ atualizadoAte: "2026-12-01T10:00:00.123457+00:00", chave: "" }, { atualizadoAte: T0, chave: "z" }), true);
});
