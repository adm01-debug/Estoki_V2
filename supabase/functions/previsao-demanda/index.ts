// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { PrevisaoDemandaSchema, validateInput } from "../_shared/schemas.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";
import { fetchIA, lerChaveIA, NOME_CHAVE_IA } from "../_shared/ai-provider.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";

interface PrevisaoDemanda {
  produto_id: string;
  produto_nome: string;
  demanda_prevista: number;
  tendencia: "alta" | "estavel" | "baixa";
  confianca: number;
  recomendacao: string;
}

/**
 * Giro de 1 un/dia, usado só quando não há movimento nos últimos 3 meses nem giro no cadastro
 * (F197). Devolver 0 fazia a tela de IA anunciar demanda nula para produto não cadastrado.
 */
const GIRO_PADRAO_MENSAL = 30;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;

  // E-085: esta funcao chama o provedor de IA pago e era a unica paga sem teto —
  // um retry em `useEffect` ou botao sem `disabled` virava fatura. `RateLimitPresets.ia` = 15/min.
  const rl = rateLimit(req, { key: "previsao-demanda", ...RateLimitPresets.ia });
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const chaveIA = lerChaveIA();
    const supabase = createClient(supabaseUrl, supabaseKey);

    const __raw = await req.json().catch(() => ({}));
    const __v = validateInput(PrevisaoDemandaSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { produto_id } = __v.data;

    console.log(
      "Iniciando previsão de demanda...",
      produto_id ? `Produto: ${produto_id}` : "Todos os produtos",
    );

    // Buscar dados históricos de movimentações
    const dataInicio = new Date();
    dataInicio.setMonth(dataInicio.getMonth() - 3);

    // Buscar produtos ativos
    let produtosQuery = supabase.from("produtos").select("id, nome, sku, giro_mensal, curva_abc");
    if (produto_id) {
      produtosQuery = produtosQuery.eq("id", produto_id);
    }
    const { data: produtos, error: produtosError } = await produtosQuery.limit(20);

    if (produtosError) throw produtosError;
    if (!produtos || produtos.length === 0) {
      return new Response(
        JSON.stringify({ previsoes: [], mensagem: "Nenhum produto encontrado" }),
        {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        },
      );
    }

    // Buscar histórico de movimentações por produto
    const { data: movimentacoes, error: movError } = await supabase
      .from("rastreamento_historico")
      .select("produto_id, quantidade, data_evento, tipo_evento, lote:lotes(eh_teste)")
      .gte("data_evento", dataInicio.toISOString())
      .in("tipo_evento", ["saida_transporte", "entrega", "separacao"]);

    if (movError) {
      console.error("Erro ao buscar movimentações:", movError);
    }

    // Calcular métricas por produto
    const metricas: Record<string, { saidas: number[]; total: number }> = {};

    // E314: movimentacao de lote de prova nao entra na previsao.
    for (const mov of (movimentacoes || []).filter(
      (m) => !(m.lote as { eh_teste?: boolean } | null)?.eh_teste,
    )) {
      if (!mov.produto_id) continue;
      if (!metricas[mov.produto_id]) {
        metricas[mov.produto_id] = { saidas: [], total: 0 };
      }
      metricas[mov.produto_id].saidas.push(mov.quantidade || 0);
      metricas[mov.produto_id].total += mov.quantidade || 0;
    }

    // Preparar contexto para IA
    const produtosContext = produtos.map((p) => ({
      id: p.id,
      nome: p.nome,
      sku: p.sku,
      giroMensal: p.giro_mensal || 0,
      curvaABC: p.curva_abc || "C",
      movimentacoes: metricas[p.id]?.total || 0,
      mediaMovimentacao: metricas[p.id]?.saidas.length
        ? (metricas[p.id].total / metricas[p.id].saidas.length).toFixed(1)
        : 0,
    }));

    // Fallback heurístico determinístico — usado quando IA falha (403, 429, timeout).
    const heuristicFallback = () => ({
      previsoes: produtos.map((p) => {
        const mov = metricas[p.id]?.total || 0;
        const giro = p.giro_mensal || 0;
        const base = mov > 0 ? Math.round(mov / 3) : giro > 0 ? giro : GIRO_PADRAO_MENSAL;
        // Sem giro no cadastro a comparação era contra zero e todo produto caía em "aumentar".
        const giroReferencia = giro > 0 ? giro : base;
        const tendencia: "alta" | "estavel" | "baixa" = p.curva_abc === "A"
          ? "alta"
          : p.curva_abc === "C"
          ? "baixa"
          : "estavel";
        return {
          produto_id: p.id,
          produto_nome: p.nome,
          demanda_prevista: base,
          tendencia,
          confianca: mov > 0 ? 70 : 45,
          recomendacao: base > giroReferencia * 1.2
            ? "Aumentar estoque de segurança"
            : base < giroReferencia * 0.8
            ? "Reduzir compras no próximo ciclo"
            : "Manter níveis atuais",
        } as PrevisaoDemanda;
      }),
      resumo: "Previsão heurística baseada em histórico e curva ABC (IA indisponível).",
    });

    // Sem a credencial a chamada ia com `Bearer undefined` e voltava 401: um request externo por nada
    // para cair no mesmo fallback. Responde o fallback heuristico direto, dizendo o motivo real.
    if (!chaveIA) {
      const fb = heuristicFallback();
      return new Response(
        JSON.stringify({
          success: true,
          fallback: true,
          motivo_fallback: `${NOME_CHAVE_IA} ausente`,
          previsoes: fb.previsoes,
          resumo: fb.resumo,
          periodo: { inicio: dataInicio.toISOString(), fim: new Date().toISOString() },
        }),
        { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }

    // Análise pelo provedor de IA (ver _shared/ai-provider.ts) para a análise
    const aiResponse = await fetchIA({
      servico: "previsao-ia",
      timeoutMs: 15000,
      // O default do helper lanca ErroExterno em qualquer status != 2xx, o que tornava o bloco
      // `if (!aiResponse.ok)` abaixo inalcancavel e mandava 403/429 para o catch (500). Aqui o
      // fallback heuristico ja escrito depende desse bloco rodar.
      falharEmErroHttp: false,
      method: "POST",
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: `Você é um especialista em previsão de demanda para gestão de estoque.
Analise os dados históricos e forneça previsões precisas.
Responda SEMPRE em formato JSON válido com a estrutura:
{
  "previsoes": [
    {
      "produto_id": "uuid",
      "demanda_prevista_mensal": number,
      "tendencia": "alta" | "estavel" | "baixa",
      "confianca_percentual": number (0-100),
      "recomendacao": "string com ação sugerida"
    }
  ],
  "resumo": "análise geral do cenário"
}`,
          },
          {
            role: "user",
            content:
              `Analise a demanda dos seguintes produtos dos últimos 3 meses e preveja a demanda para o próximo mês:

${JSON.stringify(produtosContext, null, 2)}

Considere:
- Curva ABC (A = alta rotatividade)
- Tendência das movimentações
- Sazonalidade típica

Forneça previsões e recomendações práticas.`,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("Erro AI Gateway:", aiResponse.status, errorText.slice(0, 200));
      // 402 vem do adapter: saldo ou credencial do provedor, nao do pedido.
      let motivo = `Provedor de IA ${aiResponse.status}`;
      try {
        const d = JSON.parse(errorText) as { motivo?: string };
        if (d?.motivo === "saldo") motivo = "Sem saldo no provedor de IA";
        else if (d?.motivo === "credencial") motivo = "Credencial de IA recusada";
      } catch {
        // corpo nao-JSON: mantem o status
      }
      const fb = heuristicFallback();
      return new Response(
        JSON.stringify({
          success: true,
          fallback: true,
          motivo_fallback: motivo,
          previsoes: fb.previsoes,
          resumo: fb.resumo,
          periodo: { inicio: dataInicio.toISOString(), fim: new Date().toISOString() },
        }),
        { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }

    const aiData = await aiResponse.json();
    const aiContent = aiData.choices?.[0]?.message?.content || "";

    // Extrair JSON da resposta
    let previsoes: PrevisaoDemanda[] = [];
    let resumo = "";

    try {
      // Tentar parsear JSON da resposta
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        resumo = parsed.resumo || "";

        previsoes = (parsed.previsoes || []).map((p: any) => {
          const produto = produtos.find((prod) => prod.id === p.produto_id);
          return {
            produto_id: p.produto_id,
            produto_nome: produto?.nome || "Produto",
            demanda_prevista: p.demanda_prevista_mensal || 0,
            tendencia: p.tendencia || "estavel",
            confianca: p.confianca_percentual || 50,
            recomendacao: p.recomendacao || "",
          };
        });
      }
    } catch (parseError) {
      console.error("Erro ao parsear resposta IA:", parseError);
      // Fallback com dados básicos
      previsoes = produtos.map((p) => ({
        produto_id: p.id,
        produto_nome: p.nome,
        demanda_prevista: p.giro_mensal || GIRO_PADRAO_MENSAL,
        tendencia: "estavel" as const,
        confianca: 60,
        recomendacao: "Manter níveis atuais de estoque",
      }));
      resumo = "Previsão baseada em dados históricos básicos.";
    }

    console.log(`Previsões geradas para ${previsoes.length} produtos`);

    return new Response(
      JSON.stringify({
        success: true,
        previsoes,
        resumo,
        periodo: {
          inicio: dataInicio.toISOString(),
          fim: new Date().toISOString(),
        },
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("Erro na previsão de demanda:", error);
    return erroInterno(req, error, "previsao-demanda");
  }
});
