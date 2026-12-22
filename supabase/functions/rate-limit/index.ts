import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets } from "../_shared/rate-limit.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Verificacao pontual de cota para rotas publicas (login, webhook recem-criado,
 * integracao externa). Antes `rate-limit` e `rate-limiter` eram o mesmo eco de
 * payload; agora os dois consomem o limiter de `_shared/rate-limit.ts`:
 * `rate-limiter` administra presets/consultas (exige sessao ou cron), e
 * `rate-limit` da o veredito binario com os headers HTTP padrao
 * (`X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`) para ser
 * chamada antes do login, quando ainda nao existe usuario.
 *
 * O limite pode ser sobrescrito em `system_settings` com a chave
 * `rate_limit:<preset>`.
 */
const Schema = z.object({
  preset: z.enum(Object.keys(RateLimitPresets) as [string, ...string[]]).optional(),
  key: z.string().min(1).max(120).optional(),
  scope: z.string().max(120).optional(),
  max: z.number().int().min(1).max(100_000).optional(),
  window_ms: z.number().int().min(1000).max(86_400_000).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST" && req.method !== "GET") {
    return metodoNaoPermitido(req, ["GET", "POST", "OPTIONS"]);
  }

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let entrada: z.infer<typeof Schema> = {};
    if (req.method === "GET") {
      const q = new URL(req.url).searchParams;
      entrada = {
        key: q.get("key") ?? undefined,
        preset: (q.get("preset") as keyof typeof RateLimitPresets | null) ?? undefined,
      };
    } else {
      const parsed = await corpoValidado(req, Schema);
      if (!parsed.ok) return parsed.resposta;
      entrada = parsed.data;
    }

    const presetNome = entrada.preset ?? "auth";
    const preset = (RateLimitPresets as Record<string, { max: number; windowMs: number }>)[presetNome]
      ?? RateLimitPresets.auth;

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
      key: entrada.key ?? `rate-limit:${presetNome}`,
      max: limite,
      windowMs: janela,
      scope: entrada.scope,
    });

    const respostaHeaders = {
      ...headers,
      "X-RateLimit-Remaining": String(resultado.remaining),
      "X-RateLimit-Reset": String(resultado.resetAt),
      ...(resultado.ok ? {} : { "Retry-After": String(resultado.retryAfterSec) }),
    };

    if (!resultado.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "rate_limited",
          message: "Muitas requisicoes. Tente novamente em instantes.",
          retry_after_seconds: resultado.retryAfterSec,
        }),
        { status: 429, headers: respostaHeaders },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        permitido: true,
        preset: presetNome,
        limite,
        restante: resultado.remaining,
        reset_em: new Date(resultado.resetAt).toISOString(),
      }),
      { status: 200, headers: respostaHeaders },
    );
  } catch (error) {
    return erroInterno(req, error, "rate-limit");
  }
});
