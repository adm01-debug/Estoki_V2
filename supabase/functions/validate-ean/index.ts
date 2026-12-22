import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { validarEan } from "../_shared/ean.ts";
import { erroInterno } from "../_shared/envelope.ts";

const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const raw = await req.json().catch(() => ({}));
    const codigo = (raw as { codigo?: string; barcode?: string; ean?: string }).codigo ??
      (raw as { barcode?: string }).barcode ??
      (raw as { ean?: string }).ean;

    if (codigo === undefined || codigo === null) {
      return json(req, { success: false, error: "informe 'codigo' (codigo de barras)" }, 400);
    }

    const resultado = validarEan(codigo);
    if (!resultado.valido) {
      return json(req, {
        success: false,
        function: "validate-ean",
        valido: false,
        codigo: resultado.codigo,
        formato: resultado.formato,
        motivo: resultado.motivo,
        timestamp: new Date().toISOString(),
      }, 422);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: produto, error } = await supabase
      .from("produtos")
      .select("id, sku, nome, barcode, ativo")
      .eq("barcode", resultado.codigo)
      .limit(1)
      .maybeSingle();
    if (error) throw error;

    return json(req, {
      success: true,
      function: "validate-ean",
      valido: true,
      codigo: resultado.codigo,
      formato: resultado.formato,
      cadastrado: Boolean(produto),
      produto: produto ?? null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return erroInterno(req, error, "validate-ean");
  }
});
