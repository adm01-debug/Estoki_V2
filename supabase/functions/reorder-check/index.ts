// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { lerTodas } from "../_shared/paginar.ts";
import { withLogging } from "../_shared/logger.ts";

interface Produto {
  id: string;
  sku: string | null;
  nome: string | null;
  giro_mensal: number | null;
  estoque_minimo: number | null;
  estoque_maximo: number | null;
  ponto_pedido: number | null;
  fornecedor_principal: string | null;
  tenant_id: string | null;
}

interface RegraPontoPedido {
  produto_id: string;
  ativo: boolean | null;
  ponto_pedido: number | null;
  estoque_minimo: number | null;
  lead_time_dias: number | null;
  quantidade_pedido_sugerida: number | null;
  fornecedor_preferencial: string | null;
}

interface Fornecedor {
  id: string;
  name: string;
  email: string | null;
  lead_time_days: number | null;
}

// Mesmos defaults de safety-stock: lead time ausente nao pode virar zero e o estoque
// de seguranca sai do giro diario (giro mensal / 30) x fator de cobertura x 30.
const LEAD_TIME_PADRAO = 15;

// F268: o que ja esta gravado na tabela para o produto e precisa sobreviver a rodada.
interface LinhaExistente {
  product_id: string | null;
  tenant_id: string | null;
  status: string | null;
  quantidade_ajustada: number | null;
  preco_unitario: number | null;
  observacao: string | null;
  created_at: string | null;
}
const FATOR_SEGURANCA = 1.5;

Deno.serve(
  withLogging("reorder-check", async (req, log) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const recusaSemSessao = await exigirSessaoOuCron(req);
  if (recusaSemSessao) return recusaSemSessao;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  let resumoLog: Record<string, unknown> = {};
  let erroLog: string | undefined;

  try {
    const { data: suppliers, error: erroSuppliers } = await supabase
      .from("suppliers")
      .select("id, name, email, lead_time_days");
    if (erroSuppliers) throw erroSuppliers;
    const fornecedores = (suppliers ?? []) as Fornecedor[];
    const fornecedorPorId = new Map(fornecedores.map((f) => [f.id, f]));
    const fornecedorPorNome = new Map(
      fornecedores.map((f) => [f.name.trim().toLowerCase(), f]),
    );

    // regras_ponto_pedido e a decisao do comprador por produto (lead time, quantidade e
    // fornecedor preferencial). Antes desta correcao a tabela existia e ninguem lia:
    // a sugestao saia de uma tabela demo (`products`, 21 linhas) e nao do catalogo real.
    const regras = await lerTodas<RegraPontoPedido>((de, ate) =>
      supabase
        .from("regras_ponto_pedido")
        .select(
          "produto_id, ativo, ponto_pedido, estoque_minimo, lead_time_dias, quantidade_pedido_sugerida, fornecedor_preferencial",
        )
        .order("id")
        .range(de, ate)
    );
    const regraPorProduto = new Map(
      regras.filter((r) => r.ativo !== false).map((r) => [r.produto_id, r]),
    );

    // Candidatos = produtos que o operador marcou com ponto de pedido (> 0) mais os que
    // ganharam regra (a regra pode definir o ponto de um produto que nao tem o campo).
    const comPonto = await lerTodas<Produto>((de, ate) =>
      supabase
        .from("produtos")
        .select(
          "id, sku, nome, giro_mensal, estoque_minimo, estoque_maximo, ponto_pedido, fornecedor_principal, tenant_id",
        )
        .gt("ponto_pedido", 0)
        .order("id")
        .range(de, ate)
    );
    const idsComRegra = [...regraPorProduto.keys()];
    const comRegra = idsComRegra.length === 0
      ? []
      : await lerTodas<Produto>((de, ate) =>
        supabase
          .from("produtos")
          .select(
            "id, sku, nome, giro_mensal, estoque_minimo, estoque_maximo, ponto_pedido, fornecedor_principal, tenant_id",
          )
          .in("id", idsComRegra)
          .order("id")
          .range(de, ate)
      );
    const porId = new Map<string, Produto>();
    for (const p of [...comPonto, ...comRegra]) porId.set(p.id, p);
    const candidatos = [...porId.values()];

    // Saldo real: soma de estoque_posicao por produto (mesma fonte de stock-alert e
    // safety-stock). `produtos` nao tem coluna de saldo.
    const saldo = new Map<string, number>();
    if (candidatos.length > 0) {
      const posicoes = await lerTodas<{ produto_id: string; quantidade: number | null }>((de, ate) =>
        supabase
          .from("estoque_posicao")
          .select("produto_id, quantidade")
          .in("produto_id", candidatos.map((p) => p.id))
          .order("id")
          .range(de, ate)
      );
      for (const linha of posicoes) {
        saldo.set(linha.produto_id, (saldo.get(linha.produto_id) ?? 0) + (linha.quantidade ?? 0));
      }
    }

    const belowReorder: Produto[] = [];
    const suggestions = candidatos.flatMap((p) => {
      const regra = regraPorProduto.get(p.id);
      const giro = p.giro_mensal ?? 0;
      const seguro = (regra?.estoque_minimo ?? p.estoque_minimo ?? 0) > 0
        ? (regra?.estoque_minimo ?? p.estoque_minimo)!
        : Math.ceil((giro / 30) * FATOR_SEGURANCA * 30);
      const fornecedorDoNome = p.fornecedor_principal
        ? fornecedorPorNome.get(p.fornecedor_principal.trim().toLowerCase())
        : undefined;
      const leadTime = regra?.lead_time_dias ?? fornecedorDoNome?.lead_time_days ?? LEAD_TIME_PADRAO;
      const pontoDeclarado = (regra?.ponto_pedido ?? p.ponto_pedido ?? 0) > 0
        ? (regra?.ponto_pedido ?? p.ponto_pedido)!
        : Math.ceil(seguro + (giro / 30) * leadTime);

      // Sem ponto de pedido declarado nem giro para calcular, a sugestao seria inventada.
      if (pontoDeclarado <= 0) return [];

      const atual = saldo.get(p.id) ?? 0;
      if (atual > pontoDeclarado) return [];
      belowReorder.push(p);

      const alvo = Math.max(p.estoque_maximo ?? pontoDeclarado, pontoDeclarado);
      const sugerida = regra?.quantidade_pedido_sugerida && regra.quantidade_pedido_sugerida > 0
        ? regra.quantidade_pedido_sugerida
        : Math.max(alvo - atual, 1);

      const fornecedorPreferencial = regra?.fornecedor_preferencial
        ? fornecedorPorNome.get(regra.fornecedor_preferencial.trim().toLowerCase())
        : undefined;
      const fornecedor =
        fornecedorPreferencial ?? fornecedorDoNome ?? fornecedorPorId.get(p.fornecedor_principal ?? "");

      return [
        {
          product_id: p.id,
          product_name: p.nome,
          sku: p.sku,
          // F006 (etapa 4): tenant do PRODUTO, nao um default unico para todas as
          // sugestoes. Produto sem tenant_id fica fora (ver filtro abaixo) em vez de
          // herdar o tenant padrao e aparecer na unidade errada.
          tenant_id: p.tenant_id ?? null,
          current_stock: atual,
          reorder_point: pontoDeclarado,
          suggested_quantity: sugerida,
          supplier_id: fornecedor?.id,
          supplier_name: fornecedor?.name ?? regra?.fornecedor_preferencial ?? p.fornecedor_principal,
          estimated_delivery: new Date(Date.now() + leadTime * 86400000)
            .toISOString()
            .split("T")[0],
          // F268: campos do pedido de compra que o comprador edita NA TELA. Se o cron
          // reescrevesse a linha inteira, o que ele digitou sumiria a cada rodada. Por isso
          // o upsert envia null nestes tres e o merge abaixo preserva o valor gravado.
          quantidade_ajustada: null,
          preco_unitario: null,
          observacao: null,
        },
      ];
    });

    const comTenant = suggestions.filter((s) => s.tenant_id != null);

    // Salvar sugestões
    if (comTenant.length > 0) {
      // F268: a rodada anterior sobrescrevia a linha inteira. `quantidade_ajustada`,
      // `preco_unitario` e `observacao` sao o que o comprador digitou; `status` e a decisao
      // dele (aprovada/ignorada). O upsert mandava status "pending" e a quantidade sugerida
      // por cima, ou seja, cada rodada desfazia o trabalho dele e o alerta voltava. Agora a
      // rodada le o que esta gravado e faz o merge antes de gravar.
      const existentes = await lerTodas<LinhaExistente>((de, ate) =>
        supabase
          .from("reorder_suggestions")
          .select(
            "product_id, tenant_id, status, quantidade_ajustada, preco_unitario, observacao, created_at",
          )
          .in("product_id", comTenant.map((s) => s.product_id))
          .order("id")
          .range(de, ate)
      );
      const porProduto = new Map(
        existentes.map((l) => [`${l.tenant_id ?? ""}|${l.product_id ?? ""}`, l]),
      );

      // F051: supabase-js devolve { error } em vez de lancar; sem esta checagem a
      // funcao respondia success:true com sugestoes que nunca foram gravadas.
      // F268: a sugestao e uma fila, nao um estado. Sem `status`/`created_at` no payload
      // o upsert preserva o que ja está na linha (o banco não sobrescreve coluna ausente),
      // então a sugestão que o comprador já tratou não volta a "pending" a cada rodada,
      // nem perde a data em que nasceu. Valores de estoque/prazo continuam atualizados.
      const { error: erroUpsert } = await supabase.from("reorder_suggestions").upsert(
        comTenant.map((s) => {
          const gravada = porProduto.get(`${s.tenant_id ?? ""}|${s.product_id ?? ""}`);
          // F268: sugerencia ja decidida (ignorada/encomendada) nao volta para a fila,
          // e a data de nascimento nao e reescrita a cada rodada.
          return {
            ...s,
            status: gravada?.status ?? "pending",
            quantidade_ajustada: gravada?.quantidade_ajustada ?? null,
            preco_unitario: gravada?.preco_unitario ?? null,
            observacao: gravada?.observacao ?? null,
            created_at: gravada?.created_at ?? new Date().toISOString(),
          };
        }),
        // Chave por tenant (etapa 219). REDEPLOY SO DEPOIS do apply de
        // supabase/migrations/20261202146000_WMS9_unique_por_tenant_en.sql, que troca
        // uq_reorder_product por uq_reorder_tenant_product: antes disso o upsert nao acha a chave.
        { onConflict: "tenant_id,product_id" },
      );
      if (erroUpsert) throw erroUpsert;
    }

    resumoLog = {
      candidatos: candidatos.length,
      produtos_abaixo_ponto: belowReorder.length,
      sugestoes_gravadas: comTenant.length,
      regras_ativas: regraPorProduto.size,
    };

    return new Response(
      JSON.stringify({
        success: true,
        suggestions: comTenant,
        sem_tenant: suggestions.length - comTenant.length,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    erroLog = error instanceof Error ? error.message : String(error);
    return semValidacao(req, {}, erroLog);
  } finally {
    // Etapa 156: cron HTTP sob service_role, sem JWT — tenant_id da rodada fica NULL
    // (ver supabase/migrations/20261210090000). Best-effort: log nao pode quebrar o cron.
    try {
      await supabase.from("integration_logs").insert({
        integration: "reorder-check",
        action: "run",
        request: { action: "run" },
        response: erroLog ? { ok: false, error: erroLog } : { ok: true, ...resumoLog },
        status: erroLog ? "error" : "success",
      });
    } catch {
      // intencional: log é best-effort
    }
  }
}),
);
