import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { escopoDeTenant } from "../_shared/escopo-tenant.ts";
import { erroInterno, mensagemDeErro } from "../_shared/envelope.ts";
import { registrarRodadaCron } from "../_shared/integration-log.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }
  // F712: era `exigirSessao`, que recusa o `pg_cron`. Sem cron nenhum, a funcao
  // so rodava quando alguem abria /admin/simulacao, entao `metricas_operacionais`
  // ficou parada em 2026-08-13 mesmo depois de F710 arrumar a gravacao.
  const recusaSemSessao = await exigirSessaoOuCron(req);
  if (recusaSemSessao) return recusaSemSessao;
  const escopo = await escopoDeTenant(req);
  if (escopo instanceof Response) return escopo;

  // Client fora do try: o catch precisa dele para gravar o desfecho em `integration_logs`
  // (etapa 156) — cron que devolve 500 todo dia nao aparece em `cron.job_run_details`.
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    const hoje = new Date().toISOString().split("T")[0];

    // F712: `metricas_operacionais.tenant_id` tem DEFAULT `effective_tenant_id()` e a
    // policy `tenant_isolation` e RESTRICTIVE (`tenant_id = effective_tenant_id()`).
    // Chamada por cron nao tem JWT, `effective_tenant_id()` volta NULL (medido em
    // producao 07/12) e a linha gravada ficaria invisivel para as telas que a leem
    // (useKPIsOperacionais e RealtimeDashboardPage). Por isso o tenant vem explicito.
    const { data: tenantPadrao, error: erroTenant } = await supabase.rpc("default_tenant_id");
    if (erroTenant) throw erroTenant;
    if (!tenantPadrao) throw new Error("Nenhum tenant padrão configurado para gravar as métricas");

    // service_role ignora RLS: conta so um tenant -- o da sessao, ou o padrao no cron.
    const tenantId = escopo ?? tenantPadrao;

    const { data: eventos } = await supabase
      .from("eventos_triagem")
      .select("*")
      .eq("tenant_id", tenantId)
      .gte("created_at", hoje);

    const { data: posicoes } = await supabase
      .from("posicoes_estoque")
      .select("status")
      .eq("tenant_id", tenantId);

    const totalTriagens = eventos?.length || 0;
    const totalPosicoes = posicoes?.length || 0;
    // O enum de posicoes_estoque.status e livre|porta_palete|ocupado|box|reservado|
    // bloqueado. O filtro era `=== "ocupada"`, valor que nao existe, entao a ocupacao
    // saia 0% com 76 das 164 posicoes ocupadas (46,34%).
    const posicoesOcupadas = posicoes?.filter((p) => p.status === "ocupado").length || 0;
    const taxaOcupacao = totalPosicoes > 0 ? (posicoesOcupadas / totalPosicoes) * 100 : 0;

    const kpis = {
      triagens_dia: totalTriagens,
      total_posicoes: totalPosicoes,
      posicoes_ocupadas: posicoesOcupadas,
      taxa_ocupacao: taxaOcupacao.toFixed(2),
      calculated_at: new Date().toISOString(),
    };

    // metricas_operacionais nao tem as colunas tipo/valor/dados: o insert anterior
    // falhava com 42703 todo dia e o erro era descartado, entao a tabela parou em
    // 2026-08-13 enquanto a funcao respondia 200. As colunas reais sao itens_triados,
    // posicoes_totais e posicoes_ocupadas, com UNIQUE (data). `taxa_ocupacao` NAO
    // entra aqui: e coluna GENERATED ALWAYS a partir de ocupadas/totais, e escrever
    // nela da 428C9.
    // UNIQUE (data): ha uma linha por dia, do tenant padrao. Outro tenant so recebe o calculo,
    // senao o upsert tomaria a linha do padrao.
    if (tenantId === tenantPadrao) {
      const { error: erroGravacao } = await supabase.from("metricas_operacionais").upsert(
        {
          data: hoje,
          tenant_id: tenantPadrao,
          itens_triados: totalTriagens,
          posicoes_totais: totalPosicoes,
          posicoes_ocupadas: posicoesOcupadas,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "data" }
      );
      if (erroGravacao) throw erroGravacao;
    }

    await registrarRodadaCron(supabase, "calculate-kpis", {
      ok: true,
      detalhe: { triagens_dia: totalTriagens, posicoes_totais: totalPosicoes },
    });

    return new Response(JSON.stringify(kpis), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const mensagem = mensagemDeErro(error);
    await registrarRodadaCron(supabase, "calculate-kpis", { ok: false, erro: mensagem });
    return erroInterno(req, mensagem, "calculate-kpis");
  }
});
