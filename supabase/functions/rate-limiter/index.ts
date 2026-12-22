import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets } from "../_shared/rate-limit.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Administracao e consulta de rate limit (antes era eco de payload).
 *
 * - GET sem `key`: devolve os presets configurados.
 * - GET com `?preset=&key=`: consulta o estado do balde do chamador.
 * - POST: avalia a cota para o preset informado e devolve o veredito
 *   (`permitido`, `restante`, `reset_em`, `retry_after_seconds`).
 *
 * O limite pode ser sobrescrito em `system_settings` com a chave
 * `rate_limit:<preset>` e valor `{ "max": n, "window_ms": n }`.
 */
const Schema = z.object({
  preset: z.enum(Object.keys(RateLimitPresets) as [string, ...string[]]).optional(),
  key: z.string().min(1).max(120).optional(),
  scope: z.string().max(120).optional(),
  max: z.number().int().min(1).max(100_000).optional(),
  window_ms: z.number().int().min(1000).max(86_400_000).optional(),
});

const PRESETS = Object.fromEntries(
  Object.entries(RateLimitPresets).map(([nome, cfg]) => [nome, cfg]),
) as Record<string, { max: number; windowMs: number }>;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST" && req.method !== "GET") {
    return metodoNaoPermitido(req, ["GET", "POST", "OPTIONS"]);
  }

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let entrada: z.infer<typeof Schema> = {};
    if (req.method === "GET") {
      const q = new URL(req.url).searchParams;
      entrada = {
        preset: (q.get("preset") as keyof typeof RateLimitPresets | null) ?? undefined,
        key: q.get("key") ?? undefined,
        scope: q.get("scope") ?? undefined,
      };
      if (!entrada.key) {
        return new Response(JSON.stringify({ success: true, presets: PRESETS }), { headers });
      }
    } else {
      const parsed = await corpoValidado(req, Schema);
      if (!parsed.ok) return parsed.resposta;
      entrada = parsed.data;
    }

    const presetNome = entrada.preset ?? "read";
    const preset = PRESETS[presetNome] ?? RateLimitPresets.read;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const { data: cfg } = await supabase
      .from("system_settings")
      .select("value")
      .eq("key", `rate_limit:${presetNome}`)
      .limit(1)
      .maybeSingle();
    const config = (cfg?.value ?? {}) as { max?: number; window_ms?: number; windowMs?: number };
    const limite = entrada.max ?? (typeof config.max === "number" ? config.max : preset.max);
    const janela = entrada.window_ms ??
      (typeof config.window_ms === "number"
        ? config.window_ms
        : typeof config.windowMs === "number"
        ? config.windowMs
        : preset.windowMs);

    const resultado = rateLimit(req, {
      key: entrada.key ?? `rate-limiter:${presetNome}`,
      max: limite,
      windowMs: janela,
      scope: entrada.scope,
    });

    return new Response(
      JSON.stringify({
        success: true,
        permitido: resultado.ok,
        preset: presetNome,
        limite,
        janela_ms: janela,
        restante: resultado.remaining,
        reset_em: new Date(resultado.resetAt).toISOString(),
        retry_after_seconds: resultado.retryAfterSec,
      }),
      { status: resultado.ok ? 200 : 429, headers },
    );
  } catch (error) {
    return erroInterno(req, error, "rate-limiter");
  }
});
