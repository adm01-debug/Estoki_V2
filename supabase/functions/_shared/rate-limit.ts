/**
 * Shared rate-limit middleware for Edge Functions.
 *
 * Per-instance in-memory sliding-window limiter. Since edge instances
 * are ephemeral and can be replicated, this is a soft limit — good
 * enough to blunt brute-force / burst abuse without a Redis dependency.
 * For per-user/per-tenant strong guarantees, upgrade to Deno KV or
 * pg-based token bucket in a follow-up.
 *
 * Usage:
 *   import { rateLimit, rateLimitResponse } from "../_shared/rate-limit.ts";
 *
 *   const rl = rateLimit(req, { key: "auth-login", max: 10, windowMs: 60_000 });
 *   if (!rl.ok) return rateLimitResponse(rl, req);
 */

import { getCorsHeaders } from "./cors.ts";
import { CODIGOS, erro } from "./envelope.ts";

export interface RateLimitOptions {
  key: string;
  max: number;
  windowMs: number;
  /** Optional extra scope (e.g. userId) appended to the bucket key. */
  scope?: string;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();

function clientIdentifier(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-real-ip") ??
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ??
    "anon"
  );
}

export function rateLimit(req: Request, opts: RateLimitOptions): RateLimitResult {
  const ip = clientIdentifier(req);
  const bucketKey = `${opts.key}:${ip}${opts.scope ? `:${opts.scope}` : ""}`;
  const now = Date.now();
  let bucket = store.get(bucketKey);

  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + opts.windowMs };
    store.set(bucketKey, bucket);
  }

  bucket.count++;
  const remaining = Math.max(0, opts.max - bucket.count);
  const retryAfterSec = Math.max(0, Math.ceil((bucket.resetAt - now) / 1000));

  return {
    ok: bucket.count <= opts.max,
    remaining,
    resetAt: bucket.resetAt,
    retryAfterSec,
  };
}

export function rateLimitResponse(result: RateLimitResult, req: Request): Response {
  return new Response(
    JSON.stringify({
      error: "rate_limited",
      message: "Too many requests. Try again later.",
      retry_after_seconds: result.retryAfterSec,
    }),
    {
      status: 429,
      headers: {
        ...getCorsHeaders(req),
        "Content-Type": "application/json",
        "Retry-After": String(result.retryAfterSec),
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Reset": String(result.resetAt),
      },
    },
  );
}

/**
 * Recommended presets for common surfaces. Tune per endpoint as needed.
 */
export const RateLimitPresets = {
  auth: { max: 10, windowMs: 60_000 },
  passwordReset: { max: 3, windowMs: 15 * 60_000 },
  payment: { max: 20, windowMs: 60_000 },
  pix: { max: 30, windowMs: 60_000 },
  boleto: { max: 20, windowMs: 60_000 },
  webhook: { max: 120, windowMs: 60_000 },
  /** Chamada paga de IA: cada request vira fatura no gateway. 15/min por usuario blinda o loop
   *  acidental (retry em useEffect, botao sem disabled) sem atrapalhar uso interativo real. */
  ia: { max: 15, windowMs: 60_000 },
  read: { max: 300, windowMs: 60_000 },
  write: { max: 60, windowMs: 60_000 },
} as const;

// =============================================================================================
// Etapa E-040: teto de corpo e chave por source+ip para os webhooks de entrada
//
// Estado medido em 02/12/2026: o teto de corpo existia SOLTO dentro de uma única função —
// `webhook-handler/index.ts:39-42` conferia `content-length > 1024 * 1024` (1 MB) e devolvia
// `{ error: "Payload too large" }` fora do envelope. Os outros 4 webhooks não tinham teto nenhum
// (`grep -n "content-length" supabase/functions/{stripe-webhook,carrier-webhooks,webhook-receiver,
// shipping-track-webhook}/index.ts` -> vazio). A etapa pede 256 KB, então nem a única função com
// 413 atendia ao aceite.
//
// O que muda aqui: o teto passa a ser 256 KB, declarado num só lugar, e a chave do limite passa a
// ser `webhook:<source>` — assim uma transportadora em retry não consome a cota da Stripe.
// =============================================================================================

/**
 * Teto de corpo dos webhooks de entrada: 256 KB.
 *
 * Por que 256 KB e não 1 MB: nenhum webhook legítimo deste sistema chega perto. O maior payload
 * previsto é o lote de eventos de transportadora da v2 (E-055), na casa dos KB. Teto alto não
 * protege de nada e deixa a função pagar banda e CPU de parse por corpo que vai ser recusado.
 */
export const LIMITE_CORPO_WEBHOOK_BYTES = 256 * 1024;

/**
 * Chave de rate limit de webhook por `source`. O IP entra depois, dentro de `rateLimit()`
 * (`clientIdentifier`), então a chave final é `webhook:<source>:<ip>`.
 *
 * Por que por source e não uma cota só: `rateLimit` é por bucket, e um bucket único faria a
 * transportadora em retry agressivo gastar a cota da Stripe e derrubar cobrança. `source`
 * normalizado (minúsculo, sem espaço) para `Stripe` e `stripe` não virarem buckets diferentes.
 */
export function chaveWebhook(source: string): string {
  const limpo = source.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-") || "desconhecido";
  return `webhook:${limpo}`;
}

/**
 * Opções de `rateLimit` para um webhook de `source`, já com o preset `webhook` (120/min).
 *
 * Uso nas 5 funções:
 *   const rl = rateLimit(req, opcoesWebhook("stripe"));
 *   if (!rl.ok) return rateLimitResponse(rl, req);
 */
export function opcoesWebhook(source: string, scope?: string): RateLimitOptions {
  return { key: chaveWebhook(source), ...RateLimitPresets.webhook, scope };
}

/**
 * Confere o `content-length` contra o teto. Devolve `null` quando pode seguir, ou a resposta 413
 * pronta — pelo envelope de `_shared/envelope.ts`, não um `{ error }` solto como era no
 * `webhook-handler`.
 *
 * `content-length` ausente NÃO é recusado aqui: a plataforma pode entregar o corpo em chunks sem o
 * header. Quem precisa de garantia dura lê o corpo e mede o texto — ver `corpoExcedeLimite()`.
 */
export function limiteDeCorpoExcedido(
  req: Request,
  limiteBytes = LIMITE_CORPO_WEBHOOK_BYTES
): Response | null {
  const bruto = req.headers.get("content-length");
  if (!bruto) return null;
  const tamanho = Number.parseInt(bruto, 10);
  if (!Number.isFinite(tamanho) || tamanho <= limiteBytes) return null;
  return corpoGrandeDemais(req, limiteBytes, tamanho);
}

/** Mede o corpo JÁ LIDO (em bytes UTF-8, não em caracteres: `.length` de string mentiria para
 *  acento e emoji). Use depois de `await req.text()`, quando a assinatura já foi verificada. */
export function corpoExcedeLimite(
  corpoBruto: string,
  limiteBytes = LIMITE_CORPO_WEBHOOK_BYTES
): boolean {
  return new TextEncoder().encode(corpoBruto).byteLength > limiteBytes;
}

/** 413 pelo envelope. `limite_bytes` vai no corpo para a origem saber o que ajustar; o tamanho
 *  recebido só quando o `content-length` o informou. */
export function corpoGrandeDemais(
  req: Request,
  limiteBytes = LIMITE_CORPO_WEBHOOK_BYTES,
  tamanhoRecebido?: number
): Response {
  const detalhes: Record<string, string[]> = {
    corpo: [`excede o limite de ${limiteBytes} bytes`],
  };
  if (typeof tamanhoRecebido === "number" && Number.isFinite(tamanhoRecebido)) {
    detalhes.content_length = [String(tamanhoRecebido)];
  }
  return erro(req, 413, CODIGOS.VALIDATION_ERROR, "Corpo da requisição grande demais", detalhes);
}
