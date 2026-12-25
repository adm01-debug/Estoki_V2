import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const Schema = z.object({
  scope: z.enum(["all", "location", "product", "category"]).optional(),
  locationId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  category: z.string().max(100).optional(),
});

const TAMANHO_CHUNK = 200;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { scope, locationId, productId, category } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consulta = supabase
      .from("estoque_posicao")
      .select("produto_id, posicao_id, lote_id, quantidade")
      .order("produto_id", { ascending: true })
      .limit(20_000);
    if (locationId) consulta = consulta.eq("posicao_id", locationId);
    if (productId) consulta = consulta.eq("produto_id", productId);

    const { data: saldos, error: erroSaldos } = await consulta;
    if (erroSaldos) throw erroSaldos;

    const mapa = new Map<string, { quantidade: number; posicoes: Set<string>; lotes: Set<string> }>();
    for (const s of (saldos ?? []) as Array<{ produto_id: string; posicao_id: string; lote_id: string | null; quantidade: number | null }>) {
      const atual = mapa.get(s.produto_id) ?? { quantidade: 0, posicoes: new Set<string>(), lotes: new Set<string>() };
      atual.quantidade += Number(s.quantidade ?? 0);
      atual.posicoes.add(s.posicao_id);
      if (s.lote_id) atual.lotes.add(s.lote_id);
      mapa.set(s.produto_id, atual);
    }

    const ids = [...mapa.keys()];
    const produtosPorId = new Map<string, { sku: string | null; nome: string | null; curva_abc: string | null }>();
    for (let i = 0; i < ids.length; i += TAMANHO_CHUNK) {
      const parte = ids.slice(i, i + TAMANHO_CHUNK);
      const { data: produtos, error: erroProdutos } = await supabase
        .from("produtos")
        .select("id, sku, nome, curva_abc")
        .in("id", parte);
      if (erroProdutos) throw erroProdutos;
      for (const p of (produtos ?? []) as Array<{ id: string; sku: string | null; nome: string | null; curva_abc: string | null }>) {
        produtosPorId.set(p.id, p);
      }
    }

    let itens = ids.map((id) => {
      const info = produtosPorId.get(id) ?? { sku: null, nome: null, curva_abc: null };
      const dados = mapa.get(id)!;
      return {
        produto_id: id,
        sku: info.sku,
        nome: info.nome,
        curva_abc: info.curva_abc,
        quantidade_total: dados.quantidade,
        posicoes: dados.posicoes.size,
        lotes: dados.lotes.size,
      };
    });
    if (category) itens = itens.filter((i) => i.curva_abc === category);
    itens.sort((a, b) => b.quantidade_total - a.quantidade_total);

    return new Response(
      JSON.stringify({
        success: true,
        escopo: scope ?? "all",
        filtros: { location_id: locationId ?? null, product_id: productId ?? null, categoria: category ?? null },
        gerado_em: new Date().toISOString(),
        truncado: (saldos ?? []).length >= 20_000,
        total_produtos: itens.length,
        total_unidades: itens.reduce((acc, i) => acc + i.quantidade_total, 0),
        itens,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-snapshot");
  }
});
