import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import { LocationUtilizationQuerySchema, validateInput } from "../_shared/schemas.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Ocupação posição a posição: quem está lá, quanto e há quantos dias parado.
 * `posicoes_estoque.reservado_por/reservado_em` vêm do reserve-stock.
 */
const Schema = z.object({
  zona: z.string().max(60).optional(),
  somente_ociosas: z.boolean().optional(),
  dias_ociosa: z.number().int().min(1).max(3650).optional(),
  limite: z.number().int().min(1).max(2000).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST" && req.method !== "GET") return metodoNaoPermitido(req, ["POST", "GET", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let corpo: z.infer<typeof Schema> = {};
    if (req.method === "POST") {
      const raw = await req.json().catch(() => ({}));
      const v = validateInput<z.infer<typeof LocationUtilizationQuerySchema>>(
        LocationUtilizationQuerySchema,
        raw,
      );
      if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
      corpo = v.data;
    } else {
      const url = new URL(req.url);
      corpo = {
        zona: url.searchParams.get("zona") ?? undefined,
        somente_ociosas: url.searchParams.get("somente_ociosas") === "true",
        dias_ociosa: url.searchParams.get("dias_ociosa") ? Number(url.searchParams.get("dias_ociosa")) : undefined,
      };
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: config } = await supabase
      .from("inventario_config")
      .select("alerta_posicao_ociosa_dias")
      .limit(1)
      .maybeSingle();
    const dias = corpo.dias_ociosa ?? Number(config?.alerta_posicao_ociosa_dias ?? 30) ?? 30;

    let consulta = supabase
      .from("posicoes_estoque")
      .select("id, codigo, zona, status, reservado_por, reservado_em, estoque_posicao(quantidade, data_entrada, produto_id)")
      .limit(corpo.limite ?? 1000);
    if (corpo.zona) consulta = consulta.eq("zona", corpo.zona);
    const { data: posicoes, error: erroPosicoes } = await consulta;
    if (erroPosicoes) throw erroPosicoes;

    const agora = Date.now();
    const linhas = ((posicoes ?? []) as Array<Record<string, unknown>>).map((p) => {
      const saldos = (p.estoque_posicao as Array<{ quantidade: number | null; data_entrada: string | null }> | null) ?? [];
      const quantidade = saldos.reduce((a, s) => a + Number(s.quantidade ?? 0), 0);
      const entradaMaisAntiga = saldos
        .map((s) => (s.data_entrada ? new Date(s.data_entrada).getTime() : agora))
        .sort((a, b) => a - b)[0];
      const diasParado = Math.floor((agora - (entradaMaisAntiga ?? agora)) / 86_400_000);
      return {
        posicao_id: p.id,
        codigo: p.codigo,
        zona: p.zona,
        status: p.status,
        quantidade,
        ocupada: quantidade > 0,
        reservada: Boolean(p.reservado_por),
        reservada_em: p.reservado_em,
        dias_parado: diasParado,
        ociosa: quantidade === 0 || diasParado >= dias,
      };
    });

    const filtradas = corpo.somente_ociosas ? linhas.filter((l) => l.ociosa) : linhas;
    const ocupadas = linhas.filter((l) => l.ocupada).length;

    return new Response(
      JSON.stringify({
        success: true,
        limite_ociosa_dias: dias,
        total: linhas.length,
        ocupadas,
        ociosas: linhas.filter((l) => l.ociosa).length,
        taxa_ocupacao: linhas.length ? Number(((ocupadas / linhas.length) * 100).toFixed(2)) : 0,
        posicoes: filtradas.sort((a, b) => b.dias_parado - a.dias_parado),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "location-utilization");
  }
});
