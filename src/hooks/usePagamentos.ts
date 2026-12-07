import { useQuery } from "@tanstack/react-query";
import { pagamentosService, type FiltrosPagamentos } from "@/services/pagamentosService";

export function usePagamentos(filtros: FiltrosPagamentos = {}) {
  return useQuery({
    queryKey: ["pagamentos", filtros],
    queryFn: () => pagamentosService.listar(filtros),
  });
}
