import { z } from "zod";
import { invokeFn } from "@/lib/edge/invoke";

const CEP = /^\d{5}-?\d{3}$/;

export const CotacaoFormSchema = z.object({
  origin_zip: z.string().regex(CEP),
  destination_zip: z.string().regex(CEP),
  weight: z.number().positive().max(1000),
  length: z.number().positive().max(500),
  width: z.number().positive().max(500),
  height: z.number().positive().max(500),
});
export type CotacaoForm = z.infer<typeof CotacaoFormSchema>;

const CotacaoSchema = z.object({
  service: z.string(),
  code: z.string(),
  price: z.number(),
  delivery_days: z.number(),
  delivery_date: z.string().nullable().optional(),
  carrier: z.string(),
});

const RespostaSchema = z.object({
  success: z.boolean(),
  mode: z.enum(["real", "simulated"]),
  quotes: z.array(CotacaoSchema),
});

export type Cotacao = z.infer<typeof CotacaoSchema>;
export type ResultadoCotacao = z.infer<typeof RespostaSchema>;

export const cotacaoFreteService = {
  /** Cota SEDEX e PAC (edge `carrier-quote-correios`). `mode` diz se o preço é real. */
  async cotar(form: CotacaoForm): Promise<ResultadoCotacao> {
    const resposta = await invokeFn("carrier-quote-correios", {
      ...form,
      services: ["SEDEX", "PAC"],
    });
    return RespostaSchema.parse(resposta);
  },
};
