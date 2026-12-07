import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  atualizarStatusPedido,
  criarPedido,
  excluirFornecedor,
  listarFornecedores,
  listarPedidos,
  salvarFornecedor,
} from "@/services/comprasService";

const CHAVE_PEDIDOS = ["compras", "pedidos"] as const;
const CHAVE_FORNECEDORES = ["compras", "fornecedores"] as const;
const CINCO_MIN = 1000 * 60 * 5;

export function useCompras() {
  const queryClient = useQueryClient();
  const recarregar = (chave: readonly string[]) =>
    queryClient.invalidateQueries({ queryKey: chave });

  const pedidos = useQuery({
    queryKey: CHAVE_PEDIDOS,
    queryFn: listarPedidos,
    staleTime: CINCO_MIN,
    gcTime: CINCO_MIN * 2,
  });
  const fornecedores = useQuery({
    queryKey: CHAVE_FORNECEDORES,
    queryFn: listarFornecedores,
    staleTime: CINCO_MIN,
    gcTime: CINCO_MIN * 2,
  });

  const criar = useMutation({
    mutationFn: criarPedido,
    onSuccess: () => recarregar(CHAVE_PEDIDOS),
  });
  const mudarStatus = useMutation({
    mutationFn: (v: Parameters<typeof atualizarStatusPedido>) => atualizarStatusPedido(...v),
    onSuccess: () => recarregar(CHAVE_PEDIDOS),
  });
  const salvarForn = useMutation({
    mutationFn: salvarFornecedor,
    onSuccess: () => recarregar(CHAVE_FORNECEDORES),
  });
  const excluirForn = useMutation({
    mutationFn: excluirFornecedor,
    onSuccess: () => recarregar(CHAVE_FORNECEDORES),
  });

  return { pedidos, fornecedores, criar, mudarStatus, salvarForn, excluirForn };
}
