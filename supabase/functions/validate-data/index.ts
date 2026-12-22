import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import {
  validarCep,
  validarCnpj,
  validarCpf,
  validarEmail,
  validarTelefone,
} from "../_shared/documentos.ts";
import { validarEan } from "../_shared/ean.ts";

/**
 * Valida documento/campo de cadastro antes de gravar (CPF, CNPJ, CEP,
 * telefone, e-mail e codigo de barras).
 *
 * Antes era stub: devolvia o proprio corpo com `success: true` e nada era
 * conferido. Aqui o digito verificador e checado de verdade; a resposta traz
 * `valido` e, quando invalido, `motivo` — para o formulario dizer o que corrigir.
 */
const CampoEnum = z.enum(["cpf", "cnpj", "cep", "telefone", "email", "ean"]);

const ValidaSchema = z.object({
  tipo: CampoEnum,
  valor: z.union([z.string(), z.number()]),
}).or(z.object({
  campos: z.record(CampoEnum, z.union([z.string(), z.number()])),
}));

function validarUm(tipo: z.infer<typeof CampoEnum>, valor: string | number) {
  if (tipo === "cpf") return validarCpf(valor);
  if (tipo === "cnpj") return validarCnpj(valor);
  if (tipo === "cep") return validarCep(valor);
  if (tipo === "telefone") return validarTelefone(valor);
  if (tipo === "email") {
    const r = validarEmail(valor);
    return { valido: r.valido, normalizado: r.normalizado, ...(r.valido ? {} : { motivo: r.motivo }) };
  }
  const ean = validarEan(String(valor));
  return ean.valido
    ? { valido: true, normalizado: ean.codigo, tipo: "ean" }
    : { valido: false, normalizado: ean.codigo, motivo: ean.motivo };
}

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, ValidaSchema);
    if (!parsed.ok) return parsed.resposta;

    if ("campos" in parsed.data) {
      const resultados = Object.entries(parsed.data.campos).map(([campo, valor]) => ({
        campo,
        ...validarUm(campo as z.infer<typeof CampoEnum>, valor),
      }));
      const invalidos = resultados.filter((r) => !r.valido);
      return new Response(
        JSON.stringify({
          success: true,
          function: "validate-data",
          valido: invalidos.length === 0,
          resultados,
          invalidos: invalidos.map((r) => r.campo),
        }),
        { status: invalidos.length === 0 ? 200 : 422, headers: cabecalhos },
      );
    }

    const r = validarUm(parsed.data.tipo, parsed.data.valor);
    return new Response(
      JSON.stringify({ success: r.valido, function: "validate-data", tipo: parsed.data.tipo, ...r }),
      { status: r.valido ? 200 : 422, headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "validate-data");
  }
});
