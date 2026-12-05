import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { GeneratePdfReportSchema, validateInput } from "../_shared/schemas.ts";
import { semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof GeneratePdfReportSchema>>(GeneratePdfReportSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { tipo, filtros, titulo } = v.data;

    // `recebimentos` nao existe: o recebimento real fica em `receivings`.
    // O relatorio de estoque precisa do saldo (estoque_posicao), nao so do
    // cadastro de posicoes.
    const consultas: Record<string, () => PromiseLike<{ data: unknown[] | null; error: unknown }>> =
      {
        estoque: () =>
          supabase
            .from("estoque_posicao")
            .select(
              "produto_id, posicao_id, lote_id, quantidade, data_entrada, produtos(sku, nome), posicoes_estoque(codigo, zona)",
            )
            .limit(5000),
        triagem: () =>
          supabase.from("eventos_triagem").select("*, produtos(sku, nome)").limit(5000),
        recebimento: () => supabase.from("receivings").select("*, receiving_items(*)").limit(2000),
      };

    const { data: resultado, error: erroConsulta } = await consultas[tipo]();
    if (erroConsulta) throw erroConsulta;
    const dados = resultado ?? [];

    // Aqui integraria com biblioteca de PDF (jsPDF, PDFKit, etc)
    const pdfBase64 = btoa(JSON.stringify({ titulo, tipo, registros: dados.length, dados }));

    return new Response(
      JSON.stringify({
        success: true,
        pdf: pdfBase64,
        metadata: { tipo, registros: dados.length, geradoEm: new Date().toISOString() },
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      {
        status: 500,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  }
});
