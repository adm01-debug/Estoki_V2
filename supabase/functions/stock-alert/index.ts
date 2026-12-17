// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { montarAlertas } from "../_shared/alertas.ts";
import { semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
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
    // Estoque real: produtos (PT) + soma das quantidades em estoque_posicao
    // `.limit(500)` e teto de seguranca: sem ele a funcao carregava o catalogo inteiro
    // (20.860 produtos) numa unica resposta. Cobre so parte do catalogo por execucao —
    // paginacao em lote no cron e decisao do dono (registrada na PR).
    const { data: produtos, error } = await supabase
      .from("produtos")
      .select(
        "id, tenant_id, sku, nome, estoque_minimo, estoque_maximo, ponto_pedido, estoque:estoque_posicao(quantidade)",
      )
      .limit(500);
    if (error) throw error;

    const withStock = (produtos || []).map((p) => ({
      ...p,
      estoque_atual: (p.estoque || []).reduce((acc, e) => acc + (e.quantidade || 0), 0),
      // Sem posição e sem limiar próprio, o SKU existe só no catálogo: não é ruptura.
      tem_controle_estoque:
        (p.estoque || []).length > 0 ||
        (p.estoque_minimo || 0) > 0 ||
        (p.ponto_pedido || 0) > 0 ||
        (p.estoque_maximo || 0) > 0,
    }));

    // Fonte única das regras: quem decide o que alertar e com que severidade é a
    // configuração editável em Configurações > Alertas, não o código da função.
    const { data: config } = await supabase
      .from("alertas_config")
      .select("tipo, ativo, threshold_valor, threshold_dias, severidade");

    const alerts = montarAlertas(withStock, config);
    const outOfStock = withStock.filter(
      (p) => p.estoque_atual === 0 && p.tem_controle_estoque !== false,
    );

    // Não duplicar: último alerta ativo OU reconhecido por produto+tipo (alertas_historico).
    // F082: filtrar só "ativo" fazia reconhecer um alerta virar o próprio gatilho da duplicata
    // na rodada seguinte — operador trabalha a fila, reconhece, e no dia seguinte o mesmo
    // alerta volta. "Resolvido"/"ignorado" continuam fora: aí sim é intencional gerar de novo.
    const { data: pending } = await supabase
      .from("alertas_historico")
      .select("produto_id, tipo, created_at")
      .in("tipo", ["estoque_minimo", "ponto_pedido", "estoque_maximo"])
      .in("status", ["ativo", "reconhecido"])
      .order("created_at", { ascending: false })
      .limit(500);
    const lastOpen = new Map();
    for (const a of pending || []) {
      const key = `${a.produto_id}|${a.tipo}`;
      if (!lastOpen.has(key)) lastOpen.set(key, a.created_at);
    }

    // Apenas alertas sem duplicata ativa do mesmo produto+tipo. `tenant_id` nulo fica de
    // fora: alerta orfao nasceria no tenant de `effective_tenant_id()` do service role e
    // ficaria visivel no tenant errado (ou invisivel a todos).
    const toInsert = alerts.filter(
      (a) => a.tenant_id != null && lastOpen.get(`${a.produto_id}|${a.tipo}`) == null,
    );

    // F091: o indice unico parcial `uq_alertas_aberto_produto_tipo` e quem garante um alerta
    // aberto por produto+tipo. Se outra rodada inserir entre a leitura e este insert, o lote
    // inteiro falha com 23505; nesse caso grava linha a linha para nao perder os alertas
    // legitimos que iam junto — duplicata (23505) so conta como conflito, nao como erro.
    let criados = toInsert.length;
    let conflitos = 0;
    if (toInsert.length > 0) {
      const { error: insErr } = await supabase.from("alertas_historico").insert(toInsert);
      if (insErr) {
        if (insErr.code !== "23505") throw insErr;
        criados = 0;
        for (const alerta of toInsert) {
          const { error: linhaErr } = await supabase.from("alertas_historico").insert(alerta);
          if (!linhaErr) criados += 1;
          else if (linhaErr.code === "23505") conflitos += 1;
          else throw linhaErr;
        }
      }
    }

    resumoLog = {
      produtos_avaliados: withStock.length,
      alertas_criados: criados,
      alertas_conflitados: conflitos,
    };

    return new Response(
      JSON.stringify({
        success: true,
        alerts_created: criados,
        alerts_conflitados: conflitos,
        low_stock: alerts.filter((a) => a.tipo === "estoque_minimo").length,
        out_of_stock: outOfStock.length,
        pending_dup: alerts.length - toInsert.length,
        sem_tenant: alerts.filter((a) => a.tenant_id == null).length,
        regras_desativadas: (config || []).filter((c) => c.ativo === false).map((c) => c.tipo),
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    erroLog = error instanceof Error ? error.message : "Unknown error";
    return semValidacao(req, {}, erroLog);
  } finally {
    // Etapa 156: cron HTTP sob service_role, sem JWT — tenant_id da rodada fica NULL
    // (ver supabase/migrations/20261210090000). Best-effort: log nao pode quebrar o cron.
    try {
      await supabase.from("integration_logs").insert({
        integration: "stock-alert",
        action: "run",
        request: { action: "run" },
        response: erroLog ? { ok: false, error: erroLog } : { ok: true, ...resumoLog },
        status: erroLog ? "error" : "success",
      });
    } catch {
      // intencional: log é best-effort
    }
  }
});
