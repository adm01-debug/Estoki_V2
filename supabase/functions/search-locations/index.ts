import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { filtroOr, limitar, sanitizarTermo, TERMO_MIN } from "../_shared/busca.ts";

/**
 * Busca enderecos de armazem por zona, corredor, prateleira, nivel ou bin.
 *
 * Antes era stub (devolvia o proprio corpo com `success: true`). Agora consulta
 * `locations` (o cadastro de enderecos do WMS) e aceita tambem `codigo` de
 * `posicoes_estoque` quando `incluir_posicoes` vier ligado.
 */
const FiltroSchema = z.object({
  termo: z.string().min(TERMO_MIN).max(120),
  warehouse_id: z.string().uuid().optional(),
  status: z.string().max(30).optional(),
  incluir_posicoes: z.boolean().optional(),
  limite: z.number().int().min(1).max(100).optional(),
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "GET") return metodoNaoPermitido(req, ["GET"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const url = new URL(req.url);
    const bruto = Object.fromEntries(url.searchParams.entries());
    const parsed = FiltroSchema.safeParse({
      ...bruto,
      limite: bruto.limite ? Number(bruto.limite) : undefined,
      incluir_posicoes: bruto.incluir_posicoes === "true" ? true : undefined,
    });
    if (!parsed.success) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "termo e obrigatorio (minimo 2 caracteres)");
    }
    const filtro = parsed.data;
    const termo = sanitizarTermo(filtro.termo);
    if (!termo) return erro(req, 422, CODIGOS.VALIDATION_ERROR, "termo invalido");

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    let consultaLocais = supabase
      .from("locations")
      .select("id, warehouse_id, zone, aisle, rack, level, bin, status")
      .or(filtroOr(["zone", "aisle", "rack", "level", "bin"], termo))
      .order("zone")
      .limit(limitar(filtro.limite));
    if (filtro.warehouse_id) consultaLocais = consultaLocais.eq("warehouse_id", filtro.warehouse_id);
    if (filtro.status) consultaLocais = consultaLocais.eq("status", filtro.status);

    const locais = await consultaLocais;
    if (locais.error) throw locais.error;

    let posicoes: unknown[] = [];
    if (filtro.incluir_posicoes) {
      let consultaPos = supabase
        .from("posicoes_estoque")
        .select("id, codigo, tipo, zona, status, warehouse_id")
        .ilike("codigo", `%${termo}%`)
        .order("codigo")
        .limit(limitar(filtro.limite));
      if (filtro.warehouse_id) consultaPos = consultaPos.eq("warehouse_id", filtro.warehouse_id);
      const r = await consultaPos;
      if (r.error) throw r.error;
      posicoes = r.data ?? [];
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "search-locations",
        termo,
        locais: locais.data ?? [],
        posicoes,
        total: (locais.data?.length ?? 0) + posicoes.length,
      }),
      { headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "search-locations");
  }
});
