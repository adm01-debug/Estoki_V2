import { useQuery } from "@tanstack/react-query";
import {
  estoqueSegurancaService,
  type ParametrosSeguranca,
} from "../services/estoqueSegurancaService";

/** Cálculo de segurança/ponto de pedido (edge `safety-stock`) + contagem de produtos sem giro. */
export function useEstoqueSeguranca(params: ParametrosSeguranca) {
  const calculo = useQuery({
    queryKey: ["estoque-seguranca", params.fator_seguranca, params.lead_time_dias],
    queryFn: () => estoqueSegurancaService.calcular(params),
    staleTime: 60_000,
  });
  const semGiro = useQuery({
    queryKey: ["estoque-seguranca-sem-giro"],
    queryFn: () => estoqueSegurancaService.contarSemGiro(),
    staleTime: 5 * 60_000,
  });
  return { calculo, semGiro };
}
