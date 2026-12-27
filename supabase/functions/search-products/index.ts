import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { filtroOr, limitar, sanitizarTermo } from "../_shared/busca.ts";
import { corpoValidado, erroInterno, semValidacao } from "../_shared/envelope.ts";

const COLUNAS = ["sku", "nome", "barcode", "descricao"];

const BuscaSchema = z.object({
  termo: z.union([z.string(), z.number()]).optional(),
  q: z.union([z.string(), z.number()]).optional(),
  limite: z.union([z.number(), z.string()]).optional(),
  incluir_inativos: z.boolean().optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const corpo = await corpoValidado(req, BuscaSchema);
    if (!corpo.ok) return corpo.resposta;
    const raw = corpo.data;
    const termo = sanitizarTermo(raw.termo ?? raw.q);
    if (!termo) {
      return semValidacao(
        req,
        { termo: ["informe 'termo' com ao menos 2 caracteres"], q: ["aceito no lugar de 'termo'"] },
        "informe 'termo' com ao menos 2 caracteres",
      );
    }
    const limite = limitar(raw.limite);
    const incluirInativos = raw.incluir_inativos === true;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    let query = supabase
      .from("produtos")
      .select("id, sku, nome, barcode, unidade, ativo, estoque_minimo")
      .or(filtroOr(COLUNAS, termo))
      .order("nome")
      .limit(limite);
    if (!incluirInativos) query = query.eq("ativo", true);

    const { data, error } = await query;
    if (error) throw error;

    return new Response(
      JSON.stringify({
        success: true,
        function: "search-products",
        termo,
        total: data?.length ?? 0,
        produtos: data ?? [],
        timestamp: new Date().toISOString(),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "search-products");
  }
});
