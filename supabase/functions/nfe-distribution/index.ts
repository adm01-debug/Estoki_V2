import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erroInterno, metodoNaoPermitido, naoImplementado, semValidacao } from "../_shared/envelope.ts";
import { NfeActionSchema, validateInput } from "../_shared/schemas.ts";

/**
 * Distribuicao de DF-e (NF-e emitidas contra o CNPJ da empresa) e servico
 * webservice da SEFAZ com certificado digital A1 e NSU persistido. Nada disso
 * existe no ambiente, entao a funcao responde 501 com o que falta em vez de
 * inventar documentos — mesma postura de `nfe-cancel` e `nfe-process`.
 */
const FALTA = "certificado A1 (NFE_CERTIFICADO_BASE64) + servico de distribuicao DF-e da SEFAZ (NFE_DISTRIBUICAO_URL)";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  try {
    const v = validateInput(NfeActionSchema, await req.json().catch(() => ({})));
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    return naoImplementado(
      req,
      "Distribuicao de DF-e indisponivel: sem certificado digital e sem conexao com a SEFAZ.",
      FALTA,
    );
  } catch (error) {
    return erroInterno(req, error, "nfe-distribution");
  }
});
