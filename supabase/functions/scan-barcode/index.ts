import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { validarEan } from "../_shared/ean.ts";

/**
 * Resolve um codigo bipado para o registro que ele identifica.
 *
 * Ordem: serial (numero unico de equipamento) -> produto (barcode/sku) ->
 * posicao de estoque (codigo) -> pedido (codigo). Para cada tipo devolve so o
 * essencial para o coletor mostrar a tela certa; o resto e carregado por id.
 * EAN com digito errado e recusado antes de consultar (422), nao vira "nao achei".
 */
const ScanSchema = z.object({
  codigo: z.string().min(1).max(120),
  tipos: z.array(z.enum(["serial", "produto", "posicao", "pedido"])).optional(),
});

const ORDEM = ["serial", "produto", "posicao", "pedido"] as const;
type Tipo = (typeof ORDEM)[number];

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, ScanSchema);
    if (!parsed.ok) return parsed.resposta;
    const codigo = parsed.data.codigo.trim();
    if (!codigo) return erro(req, 422, CODIGOS.VALIDATION_ERROR, "codigo vazio");

    const ehNumerico = /^\d+$/.test(codigo) && codigo.length >= 8;
    if (ehNumerico && codigo.length <= 14) {
      const ean = validarEan(codigo);
      if (!ean.valido && ean.motivo === "digito_verificador_invalido") {
        return erro(req, 422, CODIGOS.VALIDATION_ERROR, "codigo de barras com digito verificador invalido");
      }
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const tipos = new Set<Tipo>(parsed.data.tipos ?? [...ORDEM]);

    if (tipos.has("serial")) {
      const { data } = await supabase
        .from("serial_numbers")
        .select("id, numero_serial, status, produto_id, lote_id, posicao_id")
        .eq("numero_serial", codigo)
        .maybeSingle();
      if (data) {
        return new Response(JSON.stringify({ success: true, function: "scan-barcode", tipo: "serial", registro: data }), { headers: cabecalhos });
      }
    }

    if (tipos.has("produto")) {
      const { data } = await supabase
        .from("produtos")
        .select("id, sku, nome, barcode, ativo")
        .or(`barcode.eq.${codigo},sku.eq.${codigo}`)
        .maybeSingle();
      if (data) {
        return new Response(JSON.stringify({ success: true, function: "scan-barcode", tipo: "produto", registro: data }), { headers: cabecalhos });
      }
    }

    if (tipos.has("posicao")) {
      const { data } = await supabase
        .from("posicoes_estoque")
        .select("id, codigo, tipo, zona, status, warehouse_id")
        .eq("codigo", codigo)
        .maybeSingle();
      if (data) {
        return new Response(JSON.stringify({ success: true, function: "scan-barcode", tipo: "posicao", registro: data }), { headers: cabecalhos });
      }
    }

    if (tipos.has("pedido")) {
      const { data } = await supabase
        .from("orders")
        .select("id, codigo, status, cliente_nome, data_prometida")
        .eq("codigo", codigo)
        .maybeSingle();
      if (data) {
        return new Response(JSON.stringify({ success: true, function: "scan-barcode", tipo: "pedido", registro: data }), { headers: cabecalhos });
      }
    }

    return erro(req, 404, CODIGOS.NOT_FOUND, `codigo ${codigo} nao corresponde a nenhum registro`);
  } catch (error) {
    return erroInterno(req, error, "scan-barcode");
  }
});
