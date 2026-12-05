import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { GenerateCsvSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof GenerateCsvSchema>>(GenerateCsvSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { data, columns, separator = ",", filename = "export.csv" } = v.data;
    const header = columns.join(separator);
    const rows = data.map((row: any) =>
      columns
        .map((col: string) => {
          const val = row[col] ?? "";
          return val.toString().includes(separator) ? `"${val}"` : val;
        })
        .join(separator)
    );
    const csv = [header, ...rows].join("\n");
    return new Response(csv, {
      headers: {
        ...getCorsHeaders(req),
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
