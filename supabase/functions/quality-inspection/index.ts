import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
/**
 * Registra inspecao de qualidade de um produto.
 *
 * `status` e `passed` sao derivados um do outro: aprovada -> passed true;
 * reprovada -> passed false. Aceitar os dois separados abriria o estado
 * impossivel "reprovada com passed=true". O resultado e gravado em
 * `quality_inspections` com `inspection_type` obrigatorio.
 */
const InspecaoSchema = z.object({
  product_id: z.string().uuid(),
  inspection_type: z.enum(["incoming", "in_process", "final", "periodic", "return"]),
  status: z.enum(["approved", "rejected"]),
  results: z.array(z.object({ item: z.string().max(120), ok: z.boolean(), observacao: z.string().max(500).optional() })).optional(),
  metadata: z.record(z.unknown()).optional(),
  inspector_id: z.string().uuid().optional(),
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, InspecaoSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { data: produto } = await supabase.from("produtos").select("id, nome").eq("id", dados.product_id).maybeSingle();
    if (!produto) return erro(req, 404, CODIGOS.NOT_FOUND, "produto da inspecao nao existe");

    const usuario = await usuarioDaSessao(req);
    const inspector = dados.inspector_id ?? (veioDoInterno(req) ? null : usuario);

    const { data, error } = await supabase
      .from("quality_inspections")
      .insert({
        product_id: dados.product_id,
        inspector_id: inspector,
        inspection_type: dados.inspection_type,
        status: dados.status,
        passed: dados.status === "approved",
        results: dados.results ?? [],
        metadata: dados.metadata ?? {},
      })
      .select("id, product_id, inspection_type, status, passed, created_at")
      .single();
    if (error) throw error;

    return new Response(
      JSON.stringify({ success: true, function: "quality-inspection", inspecao: data }),
      { status: 201, headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "quality-inspection");
  }
});
