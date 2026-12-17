// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  ErroPublico,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";

/**
 * Etiqueta de produto ou de posicao de estoque.
 * O codigo do produto vem do catalogo real do WMS (`produtos`), nao da tabela
 * legada `products` (21 linhas contra 20.814).
 */
const PrintLabelSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("produto"),
    produto_id: z.string().uuid(),
    quantidade: z.coerce.number().int().min(1).max(500).default(1),
    template: z.string().max(50).default("default"),
  }),
  z.object({
    type: z.literal("posicao"),
    posicao_id: z.string().uuid(),
  }),
]);

interface Produto {
  id: string;
  sku: string;
  nome: string;
  unidade: string | null;
  curva_abc: string | null;
}

interface Posicao {
  id: string;
  codigo: string;
  zona: string | null;
  porta_palete: string | null;
  secao: string | null;
  nivel: string | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, PrintLabelSchema);
    if (!parsed.ok) return parsed.resposta;
    const pedido = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (pedido.type === "posicao") {
      const { data: posicao, error } = await supabase
        .from("posicoes_estoque")
        .select("id, codigo, zona, porta_palete, secao, nivel")
        .eq("id", pedido.posicao_id)
        .maybeSingle();
      if (error) throw error;
      if (!posicao) throw new ErroPublico("Posição de estoque não encontrada", 404, "NOT_FOUND");

      const p = posicao as Posicao;
      return new Response(
        JSON.stringify({
          success: true,
          label: {
            codigo: p.codigo,
            zona: p.zona,
            porta_palete: p.porta_palete,
            secao: p.secao,
            nivel: p.nivel,
            barcode: p.codigo,
          },
        }),
        { headers },
      );
    }

    const { data: produto, error } = await supabase
      .from("produtos")
      .select("id, sku, nome, unidade, curva_abc")
      .eq("id", pedido.produto_id)
      .maybeSingle();
    if (error) throw error;
    if (!produto) throw new ErroPublico("Produto não encontrado", 404, "NOT_FOUND");

    const p = produto as Produto;
    const labels = Array.from({ length: pedido.quantidade }, () => ({
      sku: p.sku,
      nome: p.nome,
      unidade: p.unidade,
      curva_abc: p.curva_abc,
      barcode: p.sku,
      template: pedido.template,
    }));

    return new Response(
      JSON.stringify({ success: true, function: "print-label", labels }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "print-label");
  }
});
