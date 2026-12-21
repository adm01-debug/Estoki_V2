import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { NfeActionSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, naoImplementado, semValidacao } from "../_shared/envelope.ts";

/**
 * Cancelamento de NF-e exige transmissao a SEFAZ com certificado A1 — nada disso existe aqui, e antes a rota apenas ecoava o payload com `success: true`.
 */
const FALTA = "certificado A1 + transmissao de evento de cancelamento a SEFAZ";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const v = validateInput(NfeActionSchema, await req.json().catch(() => ({})));
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

    return naoImplementado(
      req,
      "Cancelamento de NF-e indisponivel: sem certificado digital e conexao com a SEFAZ.",
      FALTA,
    );
  } catch (error) {
    return erroInterno(req, error, "nfe-cancel");
  }
});
