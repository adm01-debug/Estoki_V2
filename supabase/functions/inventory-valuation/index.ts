import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const Schema = z.object({
  method: z.enum(["FIFO", "LIFO", "AVG", "STANDARD"]).optional(),
  locationId: z.string().uuid().optional(),
  category: z.string().max(100).optional(),
  asOf: z.string().max(40).optional(),
  custos: z.record(z.number().nonnegative()).optional(),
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
    const { method, locationId, category, asOf, custos } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consulta = supabase
      .from("estoque_posicao")
      .select("produto_id, quantidade, data_entrada")
      .order("data_entrada", { ascending: true })
      .limit(20_000);
    if (locationId) consulta = consulta.eq("posicao_id", locationId);
    if (asOf) consulta = consulta.lte("data_entrada", asOf);

    const { data: saldos, error: erroSaldos } = await consulta;
    if (erroSaldos) throw erroSaldos;

    const porProduto = new Map<string, number>();
    for (const s of (saldos ?? []) as Array<{ produto_id: string; quantidade: number | null }>) {
      porProduto.set(s.produto_id, (porProduto.get(s.produto_id) ?? 0) + Number(s.quantidade ?? 0));
    }

    const ids = [...porProduto.keys()];
    const produtoPorId = new Map<string, { sku: string | null; nome: string | null; curva_abc: string | null }>();
    for (let i = 0; i < ids.length; i += TAMANHO_CHUNK) {
      const parte = ids.slice(i, i + TAMANHO_CHUNK);
      const { data: produtos, error: erroProdutos } = await supabase
        .from("produtos")
        .select("id, sku, nome, curva_abc")
        .in("id", parte);
      if (erroProdutos) throw erroProdutos;
      for (const p of (produtos ?? []) as Array<{ id: string; sku: string | null; nome: string | null; curva_abc: string | null }>) {
        produtoPorId.set(p.id, p);
      }
    }

    let itens = ids.map((id) => {
      const info = produtoPorId.get(id) ?? { sku: null, nome: null, curva_abc: null };
      const quantidade = porProduto.get(id) ?? 0;
      const custo = info.sku && custos ? custos[info.sku] : undefined;
      return {
        produto_id: id,
        sku: info.sku,
        nome: info.nome,
        curva_abc: info.curva_abc,
        quantidade,
        custo_unitario: custo ?? null,
        valor_total: custo !== undefined ? Number((custo * quantidade).toFixed(2)) : null,
      };
    });
    if (category) itens = itens.filter((i) => i.curva_abc === category);
    itens.sort((a, b) => b.quantidade - a.quantidade);

    const comCusto = itens.filter((i) => i.valor_total !== null);
    const valorTotal = comCusto.reduce((acc, i) => acc + (i.valor_total ?? 0), 0);

    return new Response(
      JSON.stringify({
        success: true,
        metodo: method ?? "AVG",
        as_of: asOf ?? new Date().toISOString(),
        valor_disponivel: comCusto.length > 0,
        observacao: comCusto.length > 0
          ? undefined
          : "Catalogo nao tem tabela de custo/preco: informe `custos` por SKU para obter o valor financeiro.",
        total_unidades: itens.reduce((acc, i) => acc + i.quantidade, 0),
        valor_total: comCusto.length > 0 ? Number(valorTotal.toFixed(2)) : null,
        itens,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-valuation");
  }
});
