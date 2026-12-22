import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Carta de Correcao Eletronica (CC-e) — registro local.
 *
 * A transmissao do evento a SEFAZ exige certificado A1 e webservice de
 * recepcao de evento (mesma lacuna do `nfe-cancel`). O que da para fazer sem
 * isso, e que antes nao existia, e registrar a correcao de forma auditavel e
 * numerada por documento: cada CC-e vira uma linha em `audit_log` (action
 * `nfe_correction`) com sequencia, texto e o documento afetado. O retorno diz
 * explicitamente `transmitida: false` para ninguem tratar como autorizada.
 */
const Schema = z
  .object({
    nfeId: z.string().uuid().optional(),
    chave: z.string().min(20).max(60).optional(),
    correcao: z.string().min(15, "A correcao precisa de pelo menos 15 caracteres.").max(1000),
  })
  .refine((d) => d.nfeId || d.chave, { message: "Informe nfeId ou chave de acesso." });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { nfeId, chave, correcao } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consulta = supabase
      .from("nfe_documents")
      .select("id, number, series, access_key, status")
      .limit(1);
    consulta = nfeId ? consulta.eq("id", nfeId) : consulta.eq("access_key", chave!);
    const { data: linhas, error: erroBusca } = await consulta;
    if (erroBusca) throw erroBusca;
    const doc = (linhas ?? [])[0] as
      | { id: string; number: string | null; series: string | null; access_key: string | null; status: string | null }
      | undefined;
    if (!doc) return erro(req, 404, CODIGOS.NOT_FOUND, "NF-e nao encontrada em nfe_documents.");

    const { count, error: erroCount } = await supabase
      .from("audit_log")
      .select("id", { count: "exact", head: true })
      .eq("action", "nfe_correction")
      .eq("entity_id", doc.id);
    if (erroCount) throw erroCount;
    const sequencia = (count ?? 0) + 1;

    const autor = await usuarioDaSessao(req);
    const { error: erroInsert } = await supabase.from("audit_log").insert({
      action: "nfe_correction",
      entity_type: "nfe_document",
      entity_id: doc.id,
      entity_label: doc.access_key ?? doc.number,
      user_id: autor,
      new_values: {
        sequencia,
        correcao,
        transmitida: false,
        motivo_nao_transmitida: "sem certificado A1 e webservice SEFAZ",
      },
    });
    if (erroInsert) throw erroInsert;

    return new Response(
      JSON.stringify({
        success: true,
        correcao: {
          nfe_id: doc.id,
          numero: doc.number,
          serie: doc.series,
          sequencia,
          texto: correcao,
          registrada_em: new Date().toISOString(),
        },
        transmitida: false,
        motivo: "Carta de correcao registrada localmente. Transmissao a SEFAZ indisponivel: sem certificado A1 e endpoint de evento.",
      }),
      { status: 201, headers },
    );
  } catch (error) {
    return erroInterno(req, error, "nfe-correct");
  }
});
