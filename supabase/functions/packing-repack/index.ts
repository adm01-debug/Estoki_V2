import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import { validateInput } from "../_shared/schemas.ts";
/**
 * Recalcula os totais de um romaneio a partir dos itens reais.
 *
 * `total_entregas` = quantidade de `romaneio_itens`; `total_peso_kg` = soma de
 * `peso_kg`. Serve quando itens foram incluidos, removidos ou tiveram o peso
 * corrigido por fora e os contadores do romaneio ficaram defasados. Devolve o
 * antes/depois para auditoria.
 *
 * `total_volumes` nao e derivavel dos itens (volume e unidade de embalagem):
 * so muda se vier `total_volumes` explicito.
 */
const RepackSchema = z.object({
  romaneio_id: z.string().uuid(),
  total_volumes: z.number().int().min(0).max(100000).optional(),
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof RepackSchema>>(RepackSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: romaneio, error: erroRomaneio } = await supabase
      .from("romaneios")
      .select("id, codigo, status, total_volumes, total_peso_kg, total_entregas")
      .eq("id", v.data.romaneio_id)
      .maybeSingle();
    if (erroRomaneio) throw erroRomaneio;
    if (!romaneio) return erro(req, 404, CODIGOS.NOT_FOUND, "romaneio nao encontrado");
    if (romaneio.status === "cancelado") {
      return erro(req, 409, CODIGOS.CONFLICT, `romaneio ${romaneio.codigo} esta cancelado`);
    }

    const { data: itens, error: erroItens } = await supabase
      .from("romaneio_itens")
      .select("peso_kg")
      .eq("romaneio_id", romaneio.id)
      .limit(20_000);
    if (erroItens) throw erroItens;

    const antes = {
      total_entregas: romaneio.total_entregas ?? 0,
      total_peso_kg: Number(romaneio.total_peso_kg ?? 0),
      total_volumes: romaneio.total_volumes ?? 0,
    };
    const depois = {
      total_entregas: itens?.length ?? 0,
      total_peso_kg: Number((itens ?? []).reduce((acc, i) => acc + Number(i.peso_kg ?? 0), 0).toFixed(3)),
      total_volumes: v.data.total_volumes ?? antes.total_volumes,
    };
    const mudou = JSON.stringify(antes) !== JSON.stringify(depois);

    if (mudou) {
      const { error: erroUpdate } = await supabase
        .from("romaneios")
        .update({ ...depois, updated_at: new Date().toISOString() })
        .eq("id", romaneio.id);
      if (erroUpdate) throw erroUpdate;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "packing-repack",
        romaneio_id: romaneio.id,
        codigo: romaneio.codigo,
        antes,
        depois,
        alterado: mudou,
      }),
      { headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "packing-repack");
  }
});
