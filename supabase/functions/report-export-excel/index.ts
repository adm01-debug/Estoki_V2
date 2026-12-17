// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

const RelatorioExportSchema = z.object({
  start_date: z.string().max(40).optional(),
  end_date: z.string().max(40).optional(),
  formato: z.enum(["json", "csv", "xlsx", "pdf"]).optional(),
  campos: z.array(z.string().max(100)).max(200).optional(),
  filtros: z.record(z.unknown()).optional(),
  limit: z.coerce.number().int().min(1).max(10000).default(1000),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, RelatorioExportSchema);
    if (!parsed.ok) return parsed.resposta;

    // Contrato do relatorio ja existe na funcao `reports` (action inventory_summary);
    // esta funcao so o expoe com nome proprio. Nenhuma regra duplicada.
    const resposta = await fetchExterno(`${Deno.env.get("SUPABASE_URL")}/functions/v1/reports`, {
      servico: "reports",
      timeoutMs: 15000,
      falharEmErroHttp: false,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      },
      body: JSON.stringify({ report: "inventory_summary", params: parsed.data }),
    });

    const corpo = await resposta.json().catch(() => null);
    if (!resposta.ok || !corpo?.success) {
      console.error(`[report-export-excel] reports respondeu ${resposta.status}`);
      return erroInterno(req, new Error("relatorio indisponivel"), "report-export-excel");
    }

    return new Response(
      JSON.stringify({ success: true, function: "report-export-excel", data: corpo.data }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "report-export-excel");
  }
});
