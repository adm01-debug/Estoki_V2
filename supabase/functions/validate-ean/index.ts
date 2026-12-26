import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { validarEan } from "../_shared/ean.ts";
import { CODIGOS, corpoValidado, erroInterno, semValidacao } from "../_shared/envelope.ts";

const EanSchema = z.object({
  codigo: z.union([z.string(), z.number()]).optional(),
  barcode: z.union([z.string(), z.number()]).optional(),
  ean: z.union([z.string(), z.number()]).optional(),
});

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
    const corpo = await corpoValidado(req, EanSchema);
    if (!corpo.ok) return corpo.resposta;
    const raw = corpo.data;
    const codigo = raw.codigo ?? raw.barcode ?? raw.ean;

    if (codigo === undefined || codigo === null) {
      // `EanSchema` aceita `{}` (codigo, barcode e ean sao todos opcionais): o corpo vazio passa no
      // Zod e so entao a funcao reclama. Campo ausente e 422 com a lista de campos, nao 400 cru.
      return semValidacao(
        req,
        {
          codigo: ["informe 'codigo' (codigo de barras)"],
          barcode: ["aceito no lugar de 'codigo'"],
          ean: ["aceito no lugar de 'codigo'"],
        },
        "informe 'codigo' (codigo de barras)",
      );
    }

    const resultado = validarEan(codigo);
    if (!resultado.valido) {
      return json(req, {
        success: false,
        error: resultado.motivo ?? "EAN invalido",
        code: CODIGOS.VALIDATION_ERROR,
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
