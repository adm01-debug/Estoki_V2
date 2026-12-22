// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { IntegrationCorreiosSchema, validateInput } from "../_shared/schemas.ts";
import { semValidacao } from "../_shared/envelope.ts";
import {
  hasCredentials,
  MissingCredentialsError,
  prepostagem as correiosPrepostagem,
  quote as correiosQuote,
  track as correiosTrack,
} from "../_shared/correios.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { resolverRastreio } from "../_shared/rastreio.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const __raw = await req.json();
    const __v = validateInput<z.infer<typeof IntegrationCorreiosSchema>>(
      IntegrationCorreiosSchema,
      __raw,
    );
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { action, ...params } = __v.data;

    let result;
    switch (action) {
      case "cep": {
        // Consulta CEP via ViaCEP (gratuito)
        const response = await fetchExterno(`https://viacep.com.br/ws/${params.cep}/json/`, {
          servico: "viacep",
          timeoutMs: 15000,
        });
        const data = await response.json();
        if (data.erro) throw new Error("CEP não encontrado");
        result = {
          cep: data.cep,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
          ibge: data.ibge,
        };
        break;
      }

      case "frete": {
        const {
          cep_origem,
          cep_destino,
          peso,
          comprimento,
          altura,
          largura,
          servicos = ["04014", "04510"],
        } = params;

        if (hasCredentials()) {
          try {
            const quotes = await correiosQuote({
              originZip: cep_origem,
              destZip: cep_destino,
              weightKg: peso,
              lengthCm: comprimento,
              widthCm: largura,
              heightCm: altura,
              services: servicos,
            });
            result = {
              mode: "real",
              cotacoes: quotes.map((q) => ({
                codigo: q.code,
                nome: q.service,
                valor: q.price.toFixed(2),
                prazo: q.delivery_days,
              })),
            };
            break;
          } catch (err) {
            if (!(err instanceof MissingCredentialsError)) {
              console.error("[integration-correios/frete] fallback:", err);
            }
          }
        }

        const results = servicos.map((servico: string) => {
          const basePrice = peso * 0.5 + (comprimento * altura * largura) / 6000;
          const prices: Record<string, number> = { "04014": basePrice * 1.5, "04510": basePrice };
          const days: Record<string, number> = { "04014": 3, "04510": 8 };
          const names: Record<string, string> = { "04014": "SEDEX", "04510": "PAC" };

          return {
            codigo: servico,
            nome: names[servico] || servico,
            valor: (prices[servico] || basePrice).toFixed(2),
            prazo: days[servico] || 10,
          };
        });
        result = { mode: "simulated", cotacoes: results };
        break;
      }

      case "rastreio": {
        const rastreio = await resolverRastreio(params.codigo, "correios", {
          buscar: correiosTrack,
          temCredencial: hasCredentials,
        });
        if (rastreio.modo === "indisponivel") {
          console.warn(
            `[integration-correios/rastreio] ${params.codigo}: sem rastreio real (${rastreio.motivo})`,
          );
        }
        result = {
          mode: rastreio.modo,
          codigo: params.codigo,
          motivo: rastreio.motivo,
          eventos: rastreio.eventos.map((e) => ({
            data: e.date,
            local: e.location,
            status: e.description,
          })),
        };
        break;
      }

      case "prepostagem": {
        if (!hasCredentials()) {
          throw new Error(
            "Credenciais Correios ausentes: configure CORREIOS_USER, CORREIOS_TOKEN e CORREIOS_CARTAO",
          );
        }
        const prep = await correiosPrepostagem({
          remetente: params.remetente,
          destinatario: params.destinatario,
          servico: params.servico ?? "04014",
          volume: params.volume,
          observacao: params.observacao,
          notaFiscal: params.nota_fiscal,
        });
        result = { mode: "real", ...prep };
        break;
      }

      default:
        throw new Error("Ação inválida. Use: cep, frete, rastreio, prepostagem");
    }

    return new Response(JSON.stringify({ success: true, ...result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
});
