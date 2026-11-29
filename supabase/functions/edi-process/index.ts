import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { EdiProcessSchema, validateInput } from "../_shared/schemas.ts";

interface EDIDocument {
  type: "ORDERS" | "DESADV" | "INVOIC" | "RECADV" | "INVRPT";
  content: string;
  format?: "EDIFACT" | "X12" | "FLATFILE";
  sender_id?: string;
  receiver_id?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const v = validateInput(EdiProcessSchema, await req.json().catch(() => ({})));
    if (!v.success) {
      return new Response(JSON.stringify(v), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }
    const edi: EDIDocument = v.data;

    if (!edi.type || !edi.content) {
      throw new Error("type e content são obrigatórios");
    }

    const lines = edi.content.split("\n").filter((l) => l.trim());
    const parsedData: any = { type: edi.type, segments: [], items: [] };

    // Parser básico de EDI
    lines.forEach((line, index) => {
      const parts = line.split(/[+:~]/);
      const segment = parts[0];

      parsedData.segments.push({
        line: index + 1,
        segment,
        elements: parts.slice(1),
      });

      // Extrair dados comuns
      if (segment === "UNB") parsedData.interchange_ref = parts[5];
      if (segment === "BGM") parsedData.document_number = parts[2];
      if (segment === "DTM") parsedData.date = parts[1];
      if (segment === "LIN") {
        parsedData.items.push({
          line_number: parts[1],
          product_id: parts[3],
          quantity: null,
        });
      }
      if (segment === "QTY" && parsedData.items.length > 0) {
        parsedData.items[parsedData.items.length - 1].quantity = parseInt(parts[1]) || 0;
      }
    });

    // `edi_documents` nao existe: o documento processado fica no log de
    // auditoria, com conteudo bruto e dados extraidos.
    const documentoId = crypto.randomUUID();
    const { error } = await supabase.from("audit_log").insert({
      action: "edi_process",
      entity_type: "edi_document",
      entity_id: documentoId,
      entity_label: `${edi.type} ${edi.format || "EDIFACT"}`,
      new_values: {
        tipo: edi.type,
        formato: edi.format || "EDIFACT",
        remetente: edi.sender_id,
        destinatario: edi.receiver_id,
        conteudo_bruto: edi.content,
        dados: parsedData,
      },
    });

    if (error) throw error;

    return new Response(
      JSON.stringify({
        success: true,
        document_id: documentoId,
        parsed: parsedData,
        segments_count: parsedData.segments.length,
        items_count: parsedData.items.length,
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      status: 400,
    });
  }
});
