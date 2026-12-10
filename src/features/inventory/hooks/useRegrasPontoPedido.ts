import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  regraPontoPedidoService,
  type DadosRegra,
  type RegraPontoPedido,
} from "../services/regraPontoPedidoService";

/** Regras de ponto de pedido por produto, indexadas por `produto_id`. */
export function useRegrasPontoPedido() {
  const queryClient = useQueryClient();

  const regras = useQuery({
    queryKey: ["regras-ponto-pedido"],
    queryFn: () => regraPontoPedidoService.listar(),
    staleTime: 60_000,
  });

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: ["regras-ponto-pedido"] });
    // A regra altera ponto e quantidade sugerida que a edge `safety-stock` devolve.
    queryClient.invalidateQueries({ queryKey: ["estoque-seguranca"] });
  };

  const salvar = useMutation({
    mutationFn: (dados: DadosRegra) => regraPontoPedidoService.salvar(dados),
    onSuccess: invalidar,
  });

  const remover = useMutation({
    mutationFn: (produtoId: string) => regraPontoPedidoService.remover(produtoId),
    onSuccess: invalidar,
  });

  const porProduto = new Map<string, RegraPontoPedido>(
    (regras.data ?? []).map((r) => [r.produto_id, r])
  );

  return { regras, porProduto, salvar, remover };
}
