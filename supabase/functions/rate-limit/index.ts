import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets } from "../_shared/rate-limit.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Verificacao pontual de cota para rotas publicas (login, webhook recem-criado,
 * integracao externa). Antes esta funcao era o mesmo eco de payload do
 * `rate-limiter`; agora consome o mesmo limiter de `_shared/rate-limit.ts`, e a
 * uniao das duas rotas e simples: `rate-limiter` administra presets/consultas,
 * `rate-limit` responde so o veredito binario com os headers HTTP padrao
 * (`X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`).
 *
 * Diferente do `rate-limiter`, nao pede sessao: e para ser chamada antes do
 * login, quando ainda nao existe usuario. O balde e por IP + `key`.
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
    const resultado = rateLimit(req, {
      key: entrada.key ?? `rate-limit:${presetNome}`,
      max: entrada.max ?? preset.max,
      windowMs: entrada.window_ms ?? preset.windowMs,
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
        restante: resultado.remaining,
        reset_em: new Date(resultado.resetAt).toISOString(),
      }),
      { status: 200, headers: respostaHeaders },
    );
  } catch (error) {
    return erroInterno(req, error, "rate-limit");
  }
});
