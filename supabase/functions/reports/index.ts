// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  ErroPublico,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { clienteDoTenant, escopoDeTenant } from "../_shared/escopo-tenant.ts";
import { lerTodas } from "../_shared/paginar.ts";

const ParametrosSchema = z
  .object({
    start_date: z.string().datetime({ offset: true }).optional(),
    end_date: z.string().datetime({ offset: true }).optional(),
    type: z.string().max(40).optional(),
    limit: z.number().int().min(1).max(5000).optional(),
    threshold_percentage: z.number().min(0).max(1000).optional(),
    days_ahead: z.number().int().min(0).max(730).optional(),
    period_days: z.number().int().min(1).max(365).optional(),
    format: z.enum(["json", "csv", "pdf", "xlsx"]).optional(),
  })
  .strict();

const RelatorioSchema = z
  .object({
    report: z.enum([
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
    ]),
    params: ParametrosSchema.optional(),
    /** So vale em chamada interna; para quem tem sessao a empresa vem do token. */
    tenant_id: z.string().uuid().optional(),
  })
  .strict();

type Cliente = any;
type Parametros = z.infer<typeof ParametrosSchema>;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") {
    return metodoNaoPermitido(req, ["POST", "OPTIONS"]);
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  const corpo = await corpoValidado(req, RelatorioSchema);
  if (!corpo.ok) return corpo.resposta;

  const escopo = await escopoDeTenant(req);
  if (escopo instanceof Response) return escopo;

  // `service_role` ignora a RLS: sem o filtro o relatorio juntava dados de todas as empresas.
  const supabase = clienteDoTenant(
    createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    ),
    escopo ?? corpo.data.tenant_id ?? null,
  );

  try {
    const { report, params = {} } = corpo.data;
    const inicio = performance.now();
    let result: unknown;

    switch (report) {
      case "inventory_summary":
        result = await inventorySummary(supabase, params);
        break;
      case "stock_movement_history":
        result = await stockMovementHistory(supabase, params);
        break;
      case "low_stock_report":
        result = await lowStockReport(supabase, params);
        break;
      case "receiving_performance":
        result = await receivingPerformance(supabase, params);
        break;
      case "shipping_performance":
        result = await shippingPerformance(supabase, params);
        break;
      case "location_utilization":
        result = await locationUtilization(supabase, params);
        break;
      case "product_abc_analysis":
        result = await productABCAnalysis(supabase, params);
        break;
      case "expiry_report":
        result = await expiryReport(supabase, params);
        break;
      case "inventory_valuation":
        result = await inventoryValuation(supabase, params);
        break;
      case "kpi_dashboard":
        result = await kpiDashboard(supabase, params);
        break;
      case "picking_performance":
        result = await pickingPerformance(supabase, params);
        break;
      case "supplier_performance":
        result = await supplierPerformance(supabase, params);
        break;
      case "inventory_accuracy":
        result = await inventoryAccuracy(supabase, params);
        break;
    }

    console.log(
      `[reports] ${report} ok em ${Math.round(performance.now() - inicio)}ms`,
    );
    return new Response(JSON.stringify({ success: true, data: result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof ErroPublico) {
      return new Response(
        JSON.stringify({ success: false, code: error.codigo, error: error.message }),
        {
          status: error.status,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        },
      );
    }
    return erroInterno(req, error, "reports");
  }
});

/** Le a tabela inteira: sem paginar, o PostgREST corta em 1000 linhas e o total sai menor. */
async function lerTabela<T>(supabase: Cliente, tabela: string, colunas: string): Promise<T[]> {
  try {
    return await lerTodas<T>((de, ate) =>
      supabase.from(tabela).select(colunas).order("id").range(de, ate)
    );
  } catch (e) {
    throw new ErroPublico(
      `Falha ao ler ${tabela}: ${(e as { message?: string })?.message ?? "erro"}`,
      502,
      "DEPENDENCY_ERROR",
    );
  }
}

/** Saldo por produto, somando todas as posições (`estoque_posicao`). */
async function estoquePorProduto(supabase: Cliente): Promise<Map<string, number>> {
  const linhas = await lerTabela<{ produto_id: string | null; quantidade: number | null }>(
    supabase,
    "estoque_posicao",
    "produto_id, quantidade",
  );
  const mapa = new Map<string, number>();
  for (const linha of linhas) {
    if (!linha.produto_id) continue;
    mapa.set(linha.produto_id, (mapa.get(linha.produto_id) ?? 0) + (linha.quantidade ?? 0));
  }
  return mapa;
}

/**
 * Resumo de inventário: produtos, quantidade total e distribuição por curva ABC.
 *
 * Sem valor em reais: nenhuma tabela guarda preço de custo do produto. A leitura anterior usava
 * `lotes.valor_unitario`, que não existe, e o valor saía zero como se fosse medido.
 */
async function inventorySummary(supabase: Cliente, _params: Parametros) {
  const [lista, estoque] = await Promise.all([
    lerTabela<{ id: string; curva_abc: string | null; estoque_minimo: number | null }>(
      supabase,
      "produtos",
      "id, curva_abc, estoque_minimo",
    ),
    estoquePorProduto(supabase),
  ]);

  let quantidadeTotal = 0;
  let semEstoque = 0;
  let abaixoDoMinimo = 0;
  const porCurva: Record<string, { produtos: number; quantidade: number }> = {};

  for (const produto of lista) {
    const quantidade = estoque.get(produto.id) ?? 0;
    quantidadeTotal += quantidade;
    if (quantidade === 0) semEstoque++;
    if ((produto.estoque_minimo ?? 0) > 0 && quantidade <= (produto.estoque_minimo ?? 0)) {
      abaixoDoMinimo++;
    }
    const curva = produto.curva_abc ?? "sem_curva";
    const bucket = (porCurva[curva] ??= { produtos: 0, quantidade: 0 });
    bucket.produtos++;
    bucket.quantidade += quantidade;
  }

  return {
    total_produtos: lista.length,
    quantidade_total: quantidadeTotal,
    valor_total_estimado: null,
    produtos_sem_estoque: semEstoque,
    produtos_abaixo_do_minimo: abaixoDoMinimo,
    por_curva_abc: porCurva,
  };
}

/** Histórico de movimentações de estoque no período, agregado por tipo. */
async function stockMovementHistory(supabase: Cliente, params: Parametros) {
  const limite = params.limit ?? 1000;
  let query = supabase
    .from("stock_movements")
    .select(
      "id, product_id, type, quantity, from_location, to_location, user_id, created_at, produto:produtos(sku, nome)",
    )
    .order("created_at", { ascending: false })
    .limit(limite);

  if (params.start_date) query = query.gte("created_at", params.start_date);
  if (params.end_date) query = query.lte("created_at", params.end_date);
  if (params.type) query = query.eq("type", params.type);

  const { data, error } = await query;
  if (error) {
    throw new ErroPublico("Falha ao ler movimentações: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  const deProva = await origensDeProva(supabase);
  const movimentos = ((data ?? []) as {
    from_location: string | null;
    type: string | null;
    quantity: number | null;
    produto: { sku: string; nome: string } | null;
  }[])
    .filter((m) => !deProva.has(m.from_location ?? ""))
    .map(({ produto, ...mov }) => ({ sku: produto?.sku, nome: produto?.nome, ...mov }));
  const porTipo: Record<string, { movimentos: number; quantidade: number }> = {};
  for (const mov of movimentos) {
    const tipo = mov.type ?? "desconhecido";
    const bucket = (porTipo[tipo] ??= { movimentos: 0, quantidade: 0 });
    bucket.movimentos++;
    bucket.quantidade += mov.quantity ?? 0;
  }

  return {
    movements: movimentos,
    summary: { total: movimentos.length, by_type: porTipo },
  };
}

/** Produtos cujo estoque está abaixo do mínimo (ou do percentual informado dele). */
async function lowStockReport(supabase: Cliente, params: Parametros) {
  const limite = params.threshold_percentage ?? 100;
  const [lista, estoque] = await Promise.all([
    lerTabela<{
      id: string;
      sku: string;
      nome: string;
      estoque_minimo: number | null;
      ponto_pedido: number | null;
      curva_abc: string | null;
    }>(supabase, "produtos", "id, sku, nome, estoque_minimo, ponto_pedido, curva_abc"),
    estoquePorProduto(supabase),
  ]);

  const abaixo = lista
    .filter((p) => (p.estoque_minimo ?? 0) > 0)
    .map((p) => {
      const atual = estoque.get(p.id) ?? 0;
      const minimo = p.estoque_minimo ?? 0;
      return {
        id: p.id,
        sku: p.sku,
        nome: p.nome,
        curva_abc: p.curva_abc,
        estoque_minimo: minimo,
        ponto_pedido: p.ponto_pedido,
        current_stock: atual,
        shortage: Math.max(0, minimo - atual),
        abaixo_do_ponto_pedido: (p.ponto_pedido ?? 0) > 0 && atual <= (p.ponto_pedido ?? 0),
      };
    })
    .filter((p) => p.current_stock <= (p.estoque_minimo * limite) / 100)
    .sort((a, b) => b.shortage - a.shortage);

  return {
    products: abaixo,
    total: abaixo.length,
    critical: abaixo.filter((p) => p.current_stock === 0).length,
  };
}

/** Performance de recebimento: documentos, concluídos, tempo médio e acuracidade. */
async function receivingPerformance(supabase: Cliente, params: Parametros) {
  let query = supabase
    .from("receivings")
    .select(
      "id, status, created_at, confirmed_at, receiving_items(expected_quantity, received_quantity)",
    )
    .order("created_at", { ascending: false })
    .limit(5000);

  if (params.start_date) query = query.gte("created_at", params.start_date);
  if (params.end_date) query = query.lte("created_at", params.end_date);

  const { data, error } = await query;
  if (error) {
    throw new ErroPublico("Falha ao ler recebimentos: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  const docs = (data ?? []) as {
    status: string | null;
    created_at: string;
    confirmed_at: string | null;
    receiving_items?: { expected_quantity: number | null; received_quantity: number | null }[];
  }[];

  const concluidos = docs.filter((d) => d.confirmed_at);
  const tempoHoras = concluidos.reduce((soma, d) => {
    const inicio = new Date(d.created_at).getTime();
    const fim = new Date(d.confirmed_at as string).getTime();
    return soma + Math.max(0, fim - inicio) / 3_600_000;
  }, 0);

  let esperado = 0;
  let recebido = 0;
  for (const d of docs) {
    for (const item of d.receiving_items ?? []) {
      esperado += item.expected_quantity ?? 0;
      recebido += item.received_quantity ?? 0;
    }
  }

  return {
    total_documents: docs.length,
    completed: concluidos.length,
    pending: docs.length - concluidos.length,
    avg_processing_time_hours: concluidos.length
      ? Math.round((tempoHoras / concluidos.length) * 100) / 100
      : 0,
    accuracy_rate: esperado > 0 ? Math.round((recebido / esperado) * 10000) / 100 : 0,
  };
}

/** Performance de expedição: expedidos, entregues e distribuição por transportadora. */
async function shippingPerformance(supabase: Cliente, params: Parametros) {
  let query = supabase
    .from("shipments")
    .select("id, current_status, carrier, created_at, last_tracking_update")
    .order("created_at", { ascending: false })
    .limit(5000);

  if (params.start_date) query = query.gte("created_at", params.start_date);
  if (params.end_date) query = query.lte("created_at", params.end_date);

  const { data, error } = await query;
  if (error) {
    throw new ErroPublico("Falha ao ler expedições: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  const envios = (data ?? []) as { current_status: string | null; carrier: string | null }[];
  const porStatus: Record<string, number> = {};
  const porTransportadora: Record<string, number> = {};
  for (const envio of envios) {
    const status = envio.current_status ?? "sem_status";
    porStatus[status] = (porStatus[status] ?? 0) + 1;
    const transportadora = envio.carrier || "Outros";
    porTransportadora[transportadora] = (porTransportadora[transportadora] ?? 0) + 1;
  }

  return {
    total_shipments: envios.length,
    by_status: porStatus,
    by_carrier: porTransportadora,
  };
}

/** Utilização das posições de estoque: ocupadas, livres, bloqueadas e reservadas. */
async function locationUtilization(supabase: Cliente, params: Parametros) {
  void params;
  const posicoes = await lerTabela<{ zona: string | null; status: string | null }>(
    supabase,
    "posicoes_estoque",
    "zona, status",
  );

  const porZona: Record<string, { posicoes: number; ocupadas: number; ocupacao_percent: number }> =
    {};
  let ocupadas = 0;
  for (const posicao of posicoes) {
    const ocupada = (posicao.status ?? "").toLowerCase() === "ocupada";
    if (ocupada) ocupadas++;
    const zona = posicao.zona ?? "sem_zona";
    const bucket = (porZona[zona] ??= { posicoes: 0, ocupadas: 0, ocupacao_percent: 0 });
    bucket.posicoes++;
    if (ocupada) bucket.ocupadas++;
  }
  for (const bucket of Object.values(porZona)) {
    bucket.ocupacao_percent = Math.round((bucket.ocupadas / bucket.posicoes) * 10000) / 100;
  }

  return {
    total_posicoes: posicoes.length,
    ocupadas,
    livres: posicoes.length - ocupadas,
    ocupacao_percent: posicoes.length ? Math.round((ocupadas / posicoes.length) * 10000) / 100 : 0,
    por_zona: porZona,
  };
}

/** Curva ABC pela quantidade movimentada de saída (sem preço no catálogo). */
/** E314: ajuste de saldo de lote grava `from_location = lotes.ajuste/<id do lote>` em `stock_movements`. */
async function origensDeProva(supabase: Cliente): Promise<Set<string>> {
  const lotes = await lerTodas<{ id: string }>((de, ate) =>
    supabase.from("lotes").select("id").eq("eh_teste", true).order("id").range(de, ate)
  );
  return new Set(lotes.map((l) => `lotes.ajuste/${l.id}`));
}

async function productABCAnalysis(supabase: Cliente, params: Parametros) {
  let query = supabase
    .from("stock_movements")
    .select("product_id, quantity, type, created_at, from_location")
    .eq("type", "out")
    .limit(50000);

  const dias = params.period_days ?? 90;
  const inicio = new Date(Date.now() - dias * 86_400_000).toISOString();
  query = query.gte("created_at", inicio);

  const { data, error } = await query;
  if (error) {
    throw new ErroPublico("Falha ao ler movimentações: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  const deProva = await origensDeProva(supabase);
  const porProduto = new Map<string, number>();
  for (
    const mov of (data ?? []) as {
      product_id: string | null;
      quantity: number | null;
      from_location: string | null;
    }[]
  ) {
    if (!mov.product_id || deProva.has(mov.from_location ?? "")) continue;
    porProduto.set(mov.product_id, (porProduto.get(mov.product_id) ?? 0) + (mov.quantity ?? 0));
  }

  const { data: produtos } = await supabase
    .from("produtos")
    .select("id, sku, nome")
    .in("id", [...porProduto.keys()].slice(0, 1000));
  const nomes = new Map(
    ((produtos ?? []) as { id: string; sku: string; nome: string }[]).map((p) => [p.id, p]),
  );

  const ordenado = [...porProduto.entries()]
    .map(([id, quantidade]) => ({
      id,
      sku: nomes.get(id)?.sku ?? "",
      nome: nomes.get(id)?.nome ?? "",
      quantidade,
    }))
    .sort((a, b) => b.quantidade - a.quantidade);

  const total = ordenado.reduce((soma, p) => soma + p.quantidade, 0);
  let acumulado = 0;
  const classificados = ordenado.map((p) => {
    acumulado += p.quantidade;
    const percentualAcumulado = total > 0 ? (acumulado / total) * 100 : 0;
    const classificacao = percentualAcumulado <= 80 ? "A" : percentualAcumulado <= 95 ? "B" : "C";
    return {
      ...p,
      classification: classificacao,
      percentage_of_total: total > 0 ? Math.round((p.quantidade / total) * 10000) / 100 : 0,
    };
  });

  return {
    periodo_dias: dias,
    produtos: classificados,
    summary: {
      A: classificados.filter((p) => p.classification === "A").length,
      B: classificados.filter((p) => p.classification === "B").length,
      C: classificados.filter((p) => p.classification === "C").length,
    },
  };
}

/** Relatório de validade dos lotes: vencidos e a vencer na janela informada. */
async function expiryReport(supabase: Cliente, params: Parametros) {
  const dias = params.days_ahead ?? 30;
  const limite = new Date(Date.now() + dias * 86_400_000);
  const agora = new Date();

  const { data, error } = await supabase
    .from("lotes")
    .select(
      "id, numero_lote, data_validade, quantidade_atual, produto_id, fornecedor, status",
    )
    .eq("eh_teste", false)
    .not("data_validade", "is", null)
    .gt("quantidade_atual", 0)
    .lte("data_validade", limite.toISOString().slice(0, 10))
    .order("data_validade", { ascending: true })
    .limit(5000);

  if (error) {
    throw new ErroPublico("Falha ao ler lotes: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  const lotes = (data ?? []) as {
    id: string;
    numero_lote: string | null;
    data_validade: string;
    quantidade_atual: number | null;
    produto_id: string | null;
  }[];

  const ids = [...new Set(lotes.map((l) => l.produto_id).filter((id): id is string => !!id))];
  const { data: produtos } = ids.length
    ? await supabase.from("produtos").select("id, sku, nome").in("id", ids)
    : { data: [] };
  const nomes = new Map(
    ((produtos ?? []) as { id: string; sku: string; nome: string }[]).map((p) => [p.id, p]),
  );

  const enriquecidos = lotes.map((lote) => ({
    ...lote,
    sku: lote.produto_id ? (nomes.get(lote.produto_id)?.sku ?? "") : "",
    nome: lote.produto_id ? (nomes.get(lote.produto_id)?.nome ?? "") : "",
  }));

  const vencidos = enriquecidos.filter((l) => new Date(l.data_validade) < agora);
  const aVencer = enriquecidos.filter((l) => new Date(l.data_validade) >= agora);

  return {
    expired: vencidos,
    expiring_soon: aVencer,
    total_expired: vencidos.length,
    total_expiring: aVencer.length,
    janela_dias: dias,
  };
}

/**
 * Unidades em estoque por curva ABC. O valor vai nulo pelo mesmo motivo de `inventorySummary`:
 * não há preço de custo no cadastro, e zero seria lido como estoque que não vale nada.
 */
async function inventoryValuation(supabase: Cliente, params: Parametros) {
  void params;
  const [produtos, estoque] = await Promise.all([
    lerTabela<{ id: string; curva_abc: string | null }>(supabase, "produtos", "id, curva_abc"),
    estoquePorProduto(supabase),
  ]);

  let totalItens = 0;
  let semPreco = 0;
  const porCurva: Record<string, { itens: number }> = {};

  for (const produto of produtos) {
    const quantidade = estoque.get(produto.id) ?? 0;
    if (quantidade <= 0) continue;
    semPreco++;
    totalItens += quantidade;
    const bucket = (porCurva[produto.curva_abc ?? "sem_curva"] ??= { itens: 0 });
    bucket.itens += quantidade;
  }

  return {
    total_items: totalItens,
    total_value: null,
    produtos_sem_preco: semPreco,
    by_curva_abc: porCurva,
  };
}

/** KPIs operacionais: recebimentos, expedições, estoque baixo e movimentações do mês. */
async function kpiDashboard(supabase: Cliente, params: Parametros) {
  void params;
  const agora = new Date();
  const inicioDoDia = new Date(
    agora.getFullYear(),
    agora.getMonth(),
    agora.getDate(),
  ).toISOString();
  const inicioDoMes = new Date(agora.getFullYear(), agora.getMonth(), 1).toISOString();

  const [recebimentos, expedicoes, produtos, movimentos] = await Promise.all([
    supabase.from("receivings").select("id", { count: "exact", head: true }).gte(
      "created_at",
      inicioDoDia,
    ),
    supabase.from("shipments").select("id", { count: "exact", head: true }).gte(
      "created_at",
      inicioDoDia,
    ),
    supabase.from("produtos").select("id", { count: "exact", head: true }).gt("estoque_minimo", 0),
    lerTodas<{ type: string | null; from_location: string | null }>((de, ate) =>
      supabase.from("stock_movements").select("type, from_location").gte("created_at", inicioDoMes)
        .order("id").range(de, ate)
    ),
  ]);

  const porTipo: Record<string, number> = {};
  const deProva = await origensDeProva(supabase);
  for (const mov of movimentos.filter((m) => !deProva.has(m.from_location ?? ""))) {
    const tipo = mov.type ?? "desconhecido";
    porTipo[tipo] = (porTipo[tipo] ?? 0) + 1;
  }

  return {
    receiving_today: recebimentos.count ?? 0,
    shipping_today: expedicoes.count ?? 0,
    produtos_com_minimo_definido: produtos.count ?? 0,
    movements_this_month: movimentos.length,
    movement_breakdown: porTipo,
  };
}

/** Performance de separação: tarefas iniciadas x concluídas e tempo médio. */
async function pickingPerformance(supabase: Cliente, params: Parametros) {
  const limite = params.limit ?? 5000;
  let query = supabase
    .from("tarefas")
    .select(
      "id, status, tipo, prioridade, tempo_real_minutos, created_at, data_inicio, data_conclusao",
    )
    .order("created_at", { ascending: false })
    .limit(limite);

  if (params.start_date) query = query.gte("created_at", params.start_date);
  if (params.end_date) query = query.lte("created_at", params.end_date);

  const { data, error } = await query;
  if (error) {
    throw new ErroPublico("Falha ao ler tarefas: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  const tarefas = (data ?? []) as {
    status: string | null;
    tipo: string | null;
    tempo_real_minutos: number | null;
    created_at: string;
    data_inicio: string | null;
    data_conclusao: string | null;
  }[];

  const concluidas = tarefas.filter((t) => t.data_conclusao || t.status === "concluida");
  const porStatus: Record<string, number> = {};
  const porTipo: Record<string, number> = {};
  let somaMinutos = 0;
  let comTempo = 0;

  for (const tarefa of tarefas) {
    const status = tarefa.status ?? "desconhecido";
    porStatus[status] = (porStatus[status] ?? 0) + 1;
    const tipo = tarefa.tipo ?? "sem_tipo";
    porTipo[tipo] = (porTipo[tipo] ?? 0) + 1;
    const minutosInformados = Number(tarefa.tempo_real_minutos);
    if (Number.isFinite(minutosInformados) && minutosInformados > 0) {
      somaMinutos += minutosInformados;
      comTempo++;
    } else if (tarefa.data_conclusao) {
      const inicio = tarefa.data_inicio ?? tarefa.created_at;
      const minutos = (new Date(tarefa.data_conclusao).getTime() - new Date(inicio).getTime()) /
        60_000;
      if (Number.isFinite(minutos) && minutos >= 0) {
        somaMinutos += minutos;
        comTempo++;
      }
    }
  }

  return {
    total_tarefas: tarefas.length,
    concluidas: concluidas.length,
    em_andamento: tarefas.length - concluidas.length,
    tempo_medio_minutos: comTempo ? Math.round((somaMinutos / comTempo) * 100) / 100 : 0,
    por_status: porStatus,
    por_tipo: porTipo,
  };
}

/** Performance de fornecedores pela tabela de scores já calculada no banco. */
async function supplierPerformance(supabase: Cliente, params: Parametros) {
  void params;
  const { data, error } = await supabase
    .from("fornecedor_scores")
    .select(
      "fornecedor, score, total_entregas, entregas_conformes, entregas_divergentes, lead_time_medio_dias, ultima_entrega",
    )
    .order("score", { ascending: false })
    .limit(1000);

  if (error) {
    throw new ErroPublico("Falha ao ler scores: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  const fornecedores = (data ?? []) as {
    fornecedor: string | null;
    score: number | null;
    total_entregas: number | null;
    entregas_conformes: number | null;
    entregas_divergentes: number | null;
    lead_time_medio_dias: number | null;
  }[];

  const comEntrega = fornecedores.filter((f) => (f.total_entregas ?? 0) > 0);
  const somaScore = comEntrega.reduce((soma, f) => soma + (f.score ?? 0), 0);

  return {
    fornecedores,
    total: fornecedores.length,
    score_medio: comEntrega.length ? Math.round((somaScore / comEntrega.length) * 100) / 100 : 0,
    criticos: fornecedores.filter((f) => (f.score ?? 0) > 0 && (f.score ?? 0) < 70).length,
  };
}

/** Acuracidade de inventário: contagens cegas por divergência encontrada. */
async function inventoryAccuracy(supabase: Cliente, params: Parametros) {
  void params;
  const { data, error } = await supabase
    .from("inventario_contagens")
    .select("*, lote:lotes(eh_teste)")
    // Contagem gerada ao iniciar o ciclo e ainda nao feita nao e acerto nem divergencia.
    .not("quantidade_contada", "is", null)
    .order("created_at", { ascending: false })
    .limit(5000);

  if (error) {
    throw new ErroPublico("Falha ao ler contagens: " + error.message, 502, "DEPENDENCY_ERROR");
  }

  // E314: contagem de lote de prova fica fora do relatorio; contagem sem lote segue contando.
  const contagens = ((data ?? []) as Record<string, unknown>[]).filter(
    (c) => !(c.lote as { eh_teste?: boolean } | null)?.eh_teste,
  );
  const divergentes = contagens.filter((c) => {
    const esperado = Number(c.quantidade_sistema);
    const contado = Number(c.quantidade_contada);
    if (!Number.isFinite(esperado) || !Number.isFinite(contado)) return false;
    return esperado !== contado;
  });

  const acertos = contagens.length - divergentes.length;
  return {
    total_contagens: contagens.length,
    acertos,
    divergentes: divergentes.length,
    acuracidade_percent: contagens.length
      ? Math.round((acertos / contagens.length) * 10000) / 100
      : 0,
  };
}
