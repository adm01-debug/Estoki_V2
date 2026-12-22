import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Rastreio pelo contrato antigo (`tracking_code`/`codigo`/`tracking_number`).
 * O rastreio de verdade e o `carrier-track` (Correios + gravacao em
 * `shipments`); aqui so normalizamos o nome do campo e repassamos a sessao.
 */
const Schema = z
  .object({
    tracking_number: z.string().min(1).max(80).optional(),
    tracking_code: z.string().min(1).max(80).optional(),
    codigo: z.string().min(1).max(80).optional(),
    carrier: z.string().max(40).optional(),
    transportadora: z.string().max(40).optional(),
  })
  .passthrough();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST" && req.method !== "GET") {
    return metodoNaoPermitido(req, ["GET", "POST", "OPTIONS"]);
  }

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let raw: Record<string, unknown> = {};
    if (req.method === "GET") {
      const q = new URL(req.url).searchParams;
      raw = {
        tracking_number: q.get("tracking_number") ?? q.get("codigo") ?? undefined,
        carrier: q.get("carrier") ?? q.get("transportadora") ?? undefined,
      };
    } else {
      raw = (await req.json().catch(() => null)) ?? {};
    }
    const v = validateInput(Schema, raw);
    if (!v.success) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Dados invalidos", v.details ?? {});
    }
    const tracking_number = v.data.tracking_number ?? v.data.tracking_code ?? v.data.codigo;
    if (!tracking_number) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Informe tracking_code ou tracking_number.");
    }

    const resposta = await fetchExterno(`${Deno.env.get("SUPABASE_URL") ?? ""}/functions/v1/carrier-track`, {
      servico: "interno",
      timeoutMs: 20000,
      falharEmErroHttp: false,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: req.headers.get("Authorization") ?? "",
      },
      body: JSON.stringify({
        tracking_number,
        carrier: v.data.carrier ?? v.data.transportadora ?? undefined,
      }),
    });
    const texto = await resposta.text();
    // Trilha de auditoria do rastreio (best-effort): falha de log nao derruba a consulta.
    try {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      );
      await supabase.from("integration_logs").insert({
        integration: "track-shipment",
        action: "track",
        request: { tracking_number, carrier: v.data.carrier ?? v.data.transportadora ?? null },
        response: { status: resposta.status },
        status: resposta.ok ? "success" : "error",
      });
    } catch (_e) {
      // log best-effort: nao derruba a consulta
    }
    return new Response(texto, { status: resposta.status, headers });
  } catch (error) {
    return erroInterno(req, error, "track-shipment");
  }
});

function validateInput<T>(schema: z.ZodType<T>, raw: unknown):
  | { success: true; data: T }
  | { success: false; details: Record<string, unknown> } {
  const r = schema.safeParse(raw);
  if (r.success) return { success: true, data: r.data };
  const details: Record<string, unknown> = {};
  for (const issue of r.error.issues) {
    details[issue.path.join(".") || "_"] = issue.message;
  }
  return { success: false, details };
}
