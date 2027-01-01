// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { AlertExpirationSchema, validateInput } from "../_shared/schemas.ts";
import { exigirSupervisao } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  // Grava em alertas_historico (RLS: so admin/supervisor). Cron e service role passam.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  let resumoLog: Record<string, unknown> = {};
  let erroLog: string | undefined;

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof AlertExpirationSchema>>(AlertExpirationSchema, raw);
    if (!v.success) {
      erroLog = v.error;
      return new Response(
        JSON.stringify({ error: v.error, details: v.details }),
        {
          status: 400,
          headers: {
            ...getCorsHeaders(req),
            "Content-Type": "application/json",
          },
        },
      );
    }

    const days_threshold = v.data.days_threshold ?? 30;
    const thresholdDate = new Date(
      Date.now() + days_threshold * 24 * 60 * 60 * 1000,
    );

    // Lotes reais (schema PT) com validade dentro do threshold e estoque > 0
    let consultaLotes = supabase
      .from("lotes")
      .select("id, produto_id, numero_lote, data_validade, quantidade_atual")
      .eq("eh_teste", false)
      .lte("data_validade", thresholdDate.toISOString().slice(0, 10));
    // service_role ignora RLS: sessao de usuario so alerta lotes do proprio tenant.
    if (aut.tenantId) consultaLotes = consultaLotes.eq("tenant_id", aut.tenantId);
    const { data: lotes, error } = await consultaLotes;
    if (error) throw error;

    // F006 (etapa 4): a funcao rodava sem nenhuma nocao de tenant -- o insert em
    // alertas_historico caia no DEFAULT effective_tenant_id() da coluna, que sob
    // service_role (sem JWT) nao e' o tenant do produto do lote. Agora o tenant vem
    // do produto, igual ao padrao ja usado em stock-alert/_shared/alertas.ts.

    const expiring = (lotes || []).filter((l) => {
      if (!l.data_validade || l.quantidade_atual <= 0) return false;
      const v = new Date(l.data_validade).setHours(0, 0, 0, 0);
      return v >= new Date().setHours(0, 0, 0, 0);
    });

    // Nomes/SKUs dos produtos (map em memória para evitar embed 1-N)
    const produtoIds = [...new Set(expiring.map((l) => l.produto_id))];
    const produtos: Record<string, { sku: string; nome: string; tenant_id: string | null }> = {};
    if (produtoIds.length > 0) {
      const { data: ps } = await supabase
        .from("produtos")
        .select("id, sku, nome, tenant_id")
        .in("id", produtoIds);
      for (const p of ps || []) produtos[p.id] = { sku: p.sku, nome: p.nome, tenant_id: p.tenant_id ?? null };
    }

    // Não duplicar: último alerta ativo OU reconhecido por lote (alertas_historico). F082:
    // filtrar só "ativo" fazia reconhecer o alerta virar o próprio gatilho da duplicata na
    // rodada seguinte do cron. "Resolvido"/"ignorado" continuam fora de propósito.
    const { data: pending } = await supabase
      .from("alertas_historico")
      .select("lote_id, created_at")
      .eq("tipo", "vencimento_proximo")
      .in("status", ["ativo", "reconhecido"])
      .order("created_at", { ascending: false });
    const lastOpen = new Map();
    for (const a of pending || []) {
      if (a.lote_id && !lastOpen.has(a.lote_id)) {
        lastOpen.set(a.lote_id, a.created_at);
      }
    }

    const alerts = expiring.map((l) => {
      const prod = produtos[l.produto_id];
      const daysUntilExpiry = Math.floor(
        (new Date(l.data_validade).getTime() - Date.now()) /
          (24 * 60 * 60 * 1000),
      );
      const severity = daysUntilExpiry <= 7
        ? "urgente"
        : daysUntilExpiry <= 15
        ? "critico"
        : "aviso";

      return {
        lote_id: l.id,
        produto_id: l.produto_id,
        tenant_id: prod?.tenant_id ?? null,
        tipo: "vencimento_proximo",
        severidade: severity,
        titulo: `Vencimento próximo: ${prod?.nome ?? "produto"}`,
        mensagem: `${
          prod?.sku ?? "SKU"
        }: lote ${l.numero_lote} (${l.quantidade_atual} un.) vence em ${daysUntilExpiry} dias`,
        status: "ativo",
        dados_contexto: {
          sku: prod?.sku,
          numero_lote: l.numero_lote,
          quantidade: l.quantidade_atual,
          data_validade: l.data_validade,
          dias_para_vencer: daysUntilExpiry,
          fonte: "alert-expiration",
        },
      };
    });

    // tenant_id nulo fica de fora, igual a stock-alert: sem ele o alerta nasceria no tenant de
    // effective_tenant_id() do service role, que nao e' o do produto.
    const toInsert = alerts.filter(
      (a) => a.tenant_id != null && lastOpen.get(a.lote_id) == null,
    );

    if (toInsert.length > 0) {
      const { error: insErr } = await supabase.from("alertas_historico").insert(
        toInsert,
      );
      if (insErr) throw insErr;
    }

    resumoLog = { lotes_vencendo: expiring.length, alertas_criados: toInsert.length };

    return new Response(
      JSON.stringify({
        success: true,
        alerts_created: toInsert.length,
        expiring_lots: expiring.length,
        pending_dup: alerts.length - toInsert.length,
        sem_tenant: alerts.filter((a) => a.tenant_id == null).length,
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    erroLog = error instanceof Error ? error.message : "Unknown error";
    return semValidacao(req, {}, erroLog);
  } finally {
    // Etapa 156: cron HTTP sob service_role, sem JWT — tenant_id da rodada fica NULL
    // (ver supabase/migrations/20261210090000). Best-effort: log nao pode quebrar o cron.
    try {
      await supabase.from("integration_logs").insert({
        integration: "alert-expiration",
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
