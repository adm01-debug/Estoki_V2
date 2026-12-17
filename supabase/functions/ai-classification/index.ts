// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { AiClassificationSchema, validateInput } from "../_shared/schemas.ts";
import { semValidacao } from "../_shared/envelope.ts";

interface ClassificationResult {
  category: string;
  confidence: number;
  all_scores: Record<string, number>;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: req.headers.get("Authorization")! } } },
    );

    const body = await req.json();
    const validation = validateInput<z.infer<typeof AiClassificationSchema>>(
      AiClassificationSchema,
      body,
    );

    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: validation.error, details: validation.details }),
        {
          status: 400,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        },
      );
    }

    const { text, categories, model } = validation.data;

    // Classificação simples baseada em keywords
    const scores: Record<string, number> = {};
    const textLower = text.toLowerCase();

    // Keywords por categoria (expandir conforme necessidade)
    const categoryKeywords: Record<string, string[]> = {
      eletronicos: ["celular", "notebook", "tablet", "tv", "computador", "fone", "cabo"],
      vestuario: ["roupa", "camisa", "calça", "vestido", "sapato", "tenis", "blusa"],
      alimentos: ["comida", "bebida", "lanche", "frutas", "legumes", "carne", "leite"],
      escritorio: ["caneta", "papel", "caderno", "agenda", "pasta", "grampo", "clips"],
      limpeza: ["sabão", "detergente", "desinfetante", "vassoura", "pano", "esponja"],
      ferramentas: ["martelo", "chave", "parafuso", "furadeira", "serra", "alicate"],
    };

    categories.forEach((cat) => {
      const catLower = cat.toLowerCase();
      let score = 0;

      // Verifica keywords conhecidas
      const keywords = categoryKeywords[catLower] || [];
      keywords.forEach((keyword) => {
        if (textLower.includes(keyword)) {
          score += 0.3;
        }
      });

      // Verifica se o nome da categoria aparece no texto
      if (textLower.includes(catLower)) {
        score += 0.5;
      }

      // Similaridade básica de caracteres
      const words = textLower.split(/\s+/);
      words.forEach((word) => {
        if (word.length > 3 && catLower.includes(word.substring(0, 3))) {
          score += 0.1;
        }
      });

      scores[cat] = Math.min(score, 1);
    });

    // Encontra categoria com maior score
    let bestCategory = categories[0];
    let bestScore = 0;

    Object.entries(scores).forEach(([cat, score]) => {
      if (score > bestScore) {
        bestScore = score;
        bestCategory = cat;
      }
    });

    // Se nenhuma categoria teve match, usar primeira como default
    if (bestScore === 0) {
      scores[categories[0]] = 0.1;
      bestScore = 0.1;
    }

    const result: ClassificationResult = {
      category: bestCategory,
      confidence: bestScore,
      all_scores: scores,
    };

    // Log para auditoria em `audit_log` (a tabela `ai_logs` nao existe).
    // O insert antigo era fire-and-forget; aqui o erro e apenas logado, sem
    // derrubar a classificacao.
    const { error: erroLog } = await supabaseClient.from("audit_log").insert({
      action: "ai_classification",
      entity_type: "ai",
      new_values: { texto: text, categorias: categories, modelo: model, resultado: result },
    });
    if (erroLog) console.error("ai-classification: falha ao registrar auditoria", erroLog.message);

    return new Response(JSON.stringify(result), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return semValidacao(req, {}, error instanceof Error ? error.message : String(error));
  }
});
