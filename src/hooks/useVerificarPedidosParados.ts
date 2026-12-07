import { useMutation, useQueryClient } from "@tanstack/react-query";
import { verificarPedidosParados } from "@/services/pedidosParadosService";

/** Varre pedidos parados; no sucesso a central de alertas recarrega o histórico. */
export function useVerificarPedidosParados() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (horas: number) => verificarPedidosParados(horas),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["alertas_historico"] }),
  });
}
