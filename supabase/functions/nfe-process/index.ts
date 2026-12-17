// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { NfeProcessSchema, validateInput } from "../_shared/schemas.ts";
import { CODIGOS, naoImplementado, semValidacao } from "../_shared/envelope.ts";

/**
 * `validate` e `calculate` sao calculo local e continuam. `generate` exigia a chave de acesso
 * da SEFAZ — 44 digitos com digito verificador modulo 11 que so a SEFAZ emite. A funcao montava
 * essa chave com `Math.random()` e gravava em `pagamentos`, produzindo uma NF-e que nenhuma
 * consulta oficial reconhece. Sem certificado A1 e servico de autorizacao nao existe nota;
 * agora a acao responde 501 em vez de devolver chave inventada.
 */
const FALTA_SEFAZ =
  "certificado A1 (NFE_CERTIFICADO_BASE64) + endpoint de autorizacao SEFAZ (NFE_SEFAZ_ENDPOINT)";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const __raw = await req.json();
    const __v = validateInput(NfeProcessSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { action, nfe_data } = __v.data as {
      action: "validate" | "calculate" | "generate";
      nfe_data: Record<string, any>;
    };

    let result;
    switch (action) {
      case "validate": {
        const errors = [];
        if (!nfe_data.emitente?.cnpj) errors.push("CNPJ do emitente obrigatório");
        if (!nfe_data.destinatario?.cnpj && !nfe_data.destinatario?.cpf) {
          errors.push("CPF/CNPJ do destinatário obrigatório");
        }
        if (!nfe_data.itens || nfe_data.itens.length === 0) {
          errors.push("Pelo menos 1 item obrigatório");
        }

        result = { valid: errors.length === 0, errors };
        break;
      }

      case "calculate": {
        const itens = nfe_data.itens || [];
        let totalProdutos = 0,
          totalIcms = 0,
          totalPis = 0,
          totalCofins = 0;

        itens.forEach((item: any) => {
          const valor = item.quantidade * item.valor_unitario;
          totalProdutos += valor;
          totalIcms += valor * (item.icms_aliquota || 0.18);
          totalPis += valor * 0.0165;
          totalCofins += valor * 0.076;
        });

        result = {
          total_produtos: totalProdutos.toFixed(2),
          total_icms: totalIcms.toFixed(2),
          total_pis: totalPis.toFixed(2),
          total_cofins: totalCofins.toFixed(2),
          total_nota: (totalProdutos + totalIcms).toFixed(2),
        };
        break;
      }

      case "generate": {
        // A transmissao a SEFAZ (XML assinado + envio + retorno com a chave oficial) entra aqui.
        return naoImplementado(
          req,
          "Emissao de NF-e indisponivel: sem certificado digital e transmissao a SEFAZ implementada.",
          FALTA_SEFAZ,
        );
      }

      default:
        throw new Error("Ação inválida. Use: validate, calculate, generate");
    }

    return new Response(JSON.stringify({ success: true, ...result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: {
          code: CODIGOS.INTERNAL_ERROR,
          message: error instanceof Error ? error.message : String(error),
        },
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
});
