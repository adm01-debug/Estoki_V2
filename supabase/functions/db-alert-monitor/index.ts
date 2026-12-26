/**
 * POST|GET /db-alert-monitor — Alerta automatizado de saúde do Postgres (P2 #27).
 *
 * Mede WAL, taxa de rollbacks e deadlocks via RPC `check_db_alert_thresholds`
 * (SECURITY DEFINER) e grava alertas em `alertas_historico` com dedupe de 6h.
 *
 * Auth: `x-cron-secret` (pg_cron interno), `Authorization: Bearer <METRICS_TOKEN>`
 * (scheduler externo) OU JWT admin. Nunca público — expõe forma operacional do banco.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { type Logger, withLogging } from "../_shared/logger.ts";
import { veioDoCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, semSessao, semValidacao } from "../_shared/envelope.ts";
import { ContratoStripeWebhook } from "../_shared/contracts/webhooks/stripe-webhook.v1.ts";
import {
  alertasDeVersaoDepreciada,
  type EventoVersaoRow,
  funcaoDaOrigem,
  normalizarVersao,
} from "./versoes.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ??
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const METRICS_TOKEN = Deno.env.get("METRICS_TOKEN") ?? "";

/** Lazy: criar no topo quebra o import do módulo (e os contract tests) sem env. */
// deno-lint-ignore no-explicit-any
let _admin: any = null;
function adminClient() {
  if (!_admin) {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes");
    }
    _admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return _admin;
}

/** Limites configuráveis pelo chamador; defaults = contrato do item P2 #27. */
export const DbAlertMonitorSchema = z.object({
  walLimitMb: z.number().int().min(64).max(102400).default(500),
  rollbackRatio: z.number().min(0.001).max(1).default(0.05),
});

function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function authorize(req: Request): Promise<boolean> {
  // Cron interno (job `db-alert-monitor-5min`): mesmo par de headers de
  // `reorder-check`/`stock-alert`. Sem isto o job tomaria 401 porque o Bearer
  // que vem do Vault não é a mesma cópia que a função vê em `SUPABASE_SERVICE_ROLE_KEY`
  // (defeito medido no F713 para `relatorios-agendados-enviar`).
  if (veioDoCron(req)) return true;
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return false;
  if (METRICS_TOKEN && safeEqual(token, METRICS_TOKEN)) return true;

  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data, error } = await userClient.auth.getUser();
  if (error || !data?.user) return false;
  const { data: roles } = await adminClient().from("user_roles").select("role").eq(
    "user_id",
    data.user.id,
  );
  return (roles ?? []).some((r: { role: string }) => r.role === "admin");
}

/**
 * Versoes depreciadas com evento nas ultimas 24h, gravadas em `alertas_historico` pela mesma RPC do
 * monitor (dedupe de 6h por `codigo`). Devolve o rotulo do alerta para o `alerts_created`.
 */
async function versoesDepreciadasComTrafego(): Promise<string[]> {
  const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: rows, error } = await adminClient()
    .from("webhook_events")
    .select("source,version")
    .eq("source", "stripe")
    .gte("recebido_em", desde)
    .limit(5000);
  if (error) throw new Error(error.message);

  const porVersao = new Map<string, number>();
  for (const row of (rows ?? []) as EventoVersaoRow[]) {
    const v = normalizarVersao(row.version);
    porVersao.set(v, (porVersao.get(v) ?? 0) + 1);
  }

  const alertas = alertasDeVersaoDepreciada(
    funcaoDaOrigem("stripe"),
    [...porVersao].map(([versao, total]) => ({ versao, total })),
    ContratoStripeWebhook.versoes,
    new Date(),
  );
  return alertas.map((a) => a.codigo + ":" + a.dados.versao);
}

const handler = async (req: Request, log: Logger): Promise<Response> => {
  const cors = getCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const headers = { ...cors, "Content-Type": "application/json" };

  if (!(await authorize(req))) {
    return semSessao(req);
  }

  const raw = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  const parsed = DbAlertMonitorSchema.safeParse(raw ?? {});
  if (!parsed.success) {
    // 422, nao 400: o corpo e JSON legivel e viola o schema -- a regra de status do envelope
    // (`_shared/http.ts`) reserva 400 para requisicao malformada. O `code` do envelope tambem
    // destrava o ramo de erro de campo do front (`src/lib/edge/invoke.ts`), que so trata 422.
    return semValidacao(req, parsed.error.flatten().fieldErrors);
  }

  const { walLimitMb, rollbackRatio } = parsed.data;
  const { data, error } = await adminClient().rpc("check_db_alert_thresholds", {
    p_wal_limit_mb: walLimitMb,
    p_rollback_ratio: rollbackRatio,
  });

  if (error) {
    log.error("db_alert.rpc_failed", { error: error.message });
    return erroInterno(req, error, "db-alert-monitor");
  }

  const result = data as Record<string, unknown>;
  const created = (result?.alerts_created as string[]) ?? [];

  // E-060: versao de contrato depreciada que continua recebendo evento. Falha aqui nao derruba o
  // monitor de banco — sao sinais independentes e o resto do resultado ja foi gravado pela RPC.
  try {
    const versoes = await versoesDepreciadasComTrafego();
    created.push(...versoes);
  } catch (e) {
    log.warn("db_alert.contract_versions_failed", {
      error: e instanceof Error ? e.message : String(e),
    });
  }
  log[created.length ? "warn" : "info"]("db_alert.checked", {
    wal_mb: result?.wal_mb,
    rollback_ratio: result?.rollback_ratio,
    delta_deadlocks: result?.delta_deadlocks,
    alerts_created: created,
  });

  return new Response(JSON.stringify(result), { headers });
};

Deno.serve(withLogging("db-alert-monitor", handler));
