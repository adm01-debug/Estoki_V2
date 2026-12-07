import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  pickingPedidoService,
  type EstrategiaSeparacao,
  type ItemParaSeparar,
} from "@/services/pickingPedidoService";

export function useGerarListaSeparacao(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      items,
      strategy,
    }: {
      items: ItemParaSeparar[];
      strategy: EstrategiaSeparacao;
    }) => pickingPedidoService.gerarLista(orderId, items, strategy),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pedido", orderId] });
      void queryClient.invalidateQueries({ queryKey: ["tarefas"] });
      void queryClient.invalidateQueries({ queryKey: ["picking-tasks"] });
    },
  });
}
