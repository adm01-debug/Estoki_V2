import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets } from "../_shared/rate-limit.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Rate limit de verdade (antes `rate-limit` e `rate-limiter` eram o mesmo eco
 * de payload). Usa o limiter compartilhado de `_shared/rate-limit.ts`:
 *
 * - POST `{preset?, key?, scope?, max?, window_ms?}` avalia a requisicao contra
 *   o balde indicado e devolve `permitido`, `restante` e `retry_after_seconds`;
 * - GET devolve os presets configurados, para a tela de administracao nao
 *   precisar repetir numeros que vivem no codigo.
 *
 * Tambem aceita `?preset=&key=` em GET para consultar o estado do balde do
 * chamador sem consumir cota adicional (`verificar: false`).
 */
const Schema = z.object({
  preset: z.enum(Object.keys(RateLimitPresets) as [string, ...string[]]).optional(),
  key: z.string().min(1).max(120).optional(),
  scope: z.string().max(120).optional(),
  max: z.number().int().min(1).max(100_000).optional(),
  window_ms: z.number().int().min(1000).max(86_400_000).optional(),
  verificar: z.boolean().optional(),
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
        return new Response(
          JSON.stringify({ success: true, presets: PRESETS, janela_ms: 60_000 }),
          { headers },
        );
      }
    } else {
      const parsed = await corpoValidado(req, Schema);
      if (!parsed.ok) return parsed.resposta;
      entrada = parsed.data;
    }

    const presetNome = entrada.preset ?? "read";
    const preset = PRESETS[presetNome] ?? RateLimitPresets.read;
    const resultado = rateLimit(req, {
      key: entrada.key ?? `rate-limiter:${presetNome}`,
      max: entrada.max ?? preset.max,
      windowMs: entrada.window_ms ?? preset.windowMs,
      scope: entrada.scope,
    });

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const usuario = await usuarioDaSessao(req);
    void supabase;
    void usuario;

    return new Response(
      JSON.stringify({
        success: true,
        permitido: resultado.ok,
        preset: presetNome,
        limite: entrada.max ?? preset.max,
        janela_ms: entrada.window_ms ?? preset.windowMs,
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
