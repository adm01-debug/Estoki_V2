// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessao } from "../_shared/auth.ts";

import { mensagemDeErro } from "../_shared/envelope.ts";

interface HealthStatus {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  version: string;
  uptime: number;
  checks: {
    database: CheckResult;
    storage: CheckResult;
    auth: CheckResult;
    cache: CheckResult;
  };
  system: {
    memory: { used: number; total: number };
    load: number[];
  };
}

interface CheckResult {
  status: "pass" | "warn" | "fail";
  latency_ms: number;
  message?: string;
}

const startTime = Date.now();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  const checks: HealthStatus["checks"] = {
    database: { status: "pass", latency_ms: 0 },
    storage: { status: "pass", latency_ms: 0 },
    auth: { status: "pass", latency_ms: 0 },
    cache: { status: "pass", latency_ms: 0 },
  };

  // Check Database
  const dbStart = Date.now();
  try {
    // Ping barato em tabela real (profiles existe sempre).
    const { error } = await supabase.from("profiles").select("id", { head: true, count: "exact" })
      .limit(1);
    checks.database.latency_ms = Date.now() - dbStart;
    if (error) {
      checks.database.status = "fail";
      checks.database.message = mensagemDeErro(error);
    }
  } catch (e: unknown) {
    checks.database.status = "fail";
    checks.database.latency_ms = Date.now() - dbStart;
    checks.database.message = e instanceof Error ? mensagemDeErro(e) : mensagemDeErro(e);
  }

  // Check Storage
  const storageStart = Date.now();
  try {
    const { error } = await supabase.storage.listBuckets();
    checks.storage.latency_ms = Date.now() - storageStart;
    if (error) {
      checks.storage.status = "warn";
      checks.storage.message = mensagemDeErro(error);
    }
  } catch (e: unknown) {
    checks.storage.status = "fail";
    checks.storage.latency_ms = Date.now() - storageStart;
    checks.storage.message = mensagemDeErro(e);
  }

  // Check Auth
  const authStart = Date.now();
  try {
    const { error } = await supabase.auth.getSession();
    checks.auth.latency_ms = Date.now() - authStart;
    if (error) {
      checks.auth.status = "warn";
      checks.auth.message = mensagemDeErro(error);
    }
  } catch (e: unknown) {
    checks.auth.status = "fail";
    checks.auth.latency_ms = Date.now() - authStart;
    checks.auth.message = mensagemDeErro(e);
  }

  // Determine overall status
  const hasFailure = Object.values(checks).some((c) => c.status === "fail");
  const hasWarning = Object.values(checks).some((c) => c.status === "warn");

  const overallStatus: HealthStatus["status"] = hasFailure
    ? "unhealthy"
    : hasWarning
    ? "degraded"
    : "healthy";

  const health: HealthStatus = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: Deno.env.get("APP_VERSION") || "1.0.0",
    uptime: Math.floor((Date.now() - startTime) / 1000),
    checks,
    system: {
      memory: { used: 0, total: 0 },
      load: [0, 0, 0],
    },
  };

  const httpStatus = overallStatus === "unhealthy" ? 503 : 200;

  return new Response(JSON.stringify(health, null, 2), {
    status: httpStatus,
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });
});
