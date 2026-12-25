import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Manifestacao do destinatario da NF-e (ciencia, confirmacao, desconhecimento,
 * nao realizada). A transmissao a SEFAZ depende de certificado A1; o registro
 * local auditavel (quem manifestou, quando, com que justificativa) e gravado em
 * `audit_log` como `nfe_manifestation`, com `transmitida: false` explicito.
 */
const Schema = z
  .object({
    nfeId: z.string().uuid().optional(),
    chave: z.string().min(20).max(60).optional(),
    tipo: z.enum(["ciencia", "confirmacao", "desconhecimento", "nao_realizada"]),
    justificativa: z.string().max(500).optional(),
  })
  .refine((d) => d.nfeId || d.chave, { message: "Informe nfeId ou chave de acesso." })
  .refine(
    (d) =>
      (d.tipo === "desconhecimento" || d.tipo === "nao_realizada")
        ? (d.justificativa ?? "").trim().length >= 15
        : true,
    { message: "Desconhecimento e nao_realizada exigem justificativa de 15 a 500 caracteres.", path: ["justificativa"] },
  );

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { nfeId, chave, tipo, justificativa } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consulta = supabase
      .from("nfe_documents")
      .select("id, number, series, access_key, emitter_cnpj, emitter_name, total_nfe")
      .limit(1);
    consulta = nfeId ? consulta.eq("id", nfeId) : consulta.eq("access_key", chave!);
    const { data: linhas, error: erroBusca } = await consulta;
    if (erroBusca) throw erroBusca;
    const doc = (linhas ?? [])[0] as
      | { id: string; number: string | null; series: string | null; access_key: string | null; emitter_cnpj: string | null; emitter_name: string | null; total_nfe: number | null }
      | undefined;
    if (!doc) return erro(req, 404, CODIGOS.NOT_FOUND, "NF-e nao encontrada em nfe_documents.");

    const autor = await usuarioDaSessao(req);
    const agora = new Date().toISOString();

    const { data: registro, error: erroInsert } = await supabase
      .from("audit_log")
      .insert({
        action: "nfe_manifestation",
        entity_type: "nfe_document",
        entity_id: doc.id,
        entity_label: doc.access_key ?? doc.number,
        user_id: autor,
        new_values: {
          tipo,
          justificativa: justificativa ?? null,
          transmitida: false,
          registrada_em: agora,
        },
      })
      .select("id, created_at")
      .single();
    if (erroInsert) throw erroInsert;

    return new Response(
      JSON.stringify({
        success: true,
        manifestacao: {
          id: registro.id,
          nfe_id: doc.id,
          numero: doc.number,
          serie: doc.series,
          emitente: doc.emitter_name,
          cnpj_emitente: doc.emitter_cnpj,
          valor: doc.total_nfe,
          tipo,
          justificativa: justificativa ?? null,
          registrada_em: registro.created_at ?? agora,
        },
        transmitida: false,
        motivo: "Manifestacao registrada localmente. Transmissao a SEFAZ indisponivel: sem certificado A1 e endpoint de evento.",
      }),
      { status: 201, headers },
    );
  } catch (error) {
    return erroInterno(req, error, "nfe-manifest");
  }
});
