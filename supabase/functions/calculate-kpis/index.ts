import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { erroInterno, mensagemDeErro } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const hoje = new Date().toISOString().split("T")[0];

    const { data: eventos } = await supabase
      .from("eventos_triagem")
      .select("*")
      .gte("created_at", hoje);

    const { data: posicoes } = await supabase.from("posicoes_estoque").select("status");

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
    const { error: erroGravacao } = await supabase.from("metricas_operacionais").upsert(
      {
        data: hoje,
        itens_triados: totalTriagens,
        posicoes_totais: totalPosicoes,
        posicoes_ocupadas: posicoesOcupadas,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "data" }
    );
    if (erroGravacao) throw erroGravacao;

    return new Response(JSON.stringify(kpis), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "calculate-kpis");
  }
});
