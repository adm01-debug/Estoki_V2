import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { useAuth } from "@/hooks/useAuth";
import { useFilialAtual } from "@/contexts/TenantContext";
import {
  atribuirTarefa,
  distribuirAutomaticamente,
  listarOperadores,
  mensagemErroDistribuicao,
  type ResultadoAtribuicao,
} from "@/services/distribuicaoTarefasService";

/**
 * Distribuição de tarefas aos operadores (`picking-assign`, inclusive a listagem de operadores).
 * Só supervisor/admin distribuem: para operador a lista nem é buscada.
 */
export function useDistribuicaoTarefas() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const podeDistribuir = hasRole("supervisor");
  const filialAtual = useFilialAtual();

  const operadoresQuery = useQuery({
    // A filial entra na chave: sem isso o cache serve os operadores da filial anterior.
    queryKey: ["tarefas-operadores", filialAtual],
    queryFn: () => listarOperadores(filialAtual),
    enabled: podeDistribuir,
    staleTime: 30_000,
  });

  const aoTerminar = () => {
    queryClient.invalidateQueries({ queryKey: ["tarefas"] });
    queryClient.invalidateQueries({ queryKey: ["tarefas-operadores"] });
  };

  const atribuir = useMutation({
    mutationFn: ({ tarefaId, operadorId }: { tarefaId: string; operadorId: string }) =>
      atribuirTarefa(tarefaId, operadorId, filialAtual),
    onSuccess: () => {
      toast.success(i18n.t("distribuicaoTarefas.sucesso.atribuida"));
      aoTerminar();
    },
    onError: (erro) => toast.error(mensagemErroDistribuicao(erro)),
  });

  const distribuir = useMutation({
    mutationFn: (limite: number) => distribuirAutomaticamente(limite, filialAtual),
    onSuccess: (res: ResultadoAtribuicao) => {
      if (res.atribuidas === 0) {
        toast.info(i18n.t("distribuicaoTarefas.sucesso.nenhuma"));
      } else {
        toast.success(
          i18n.t("distribuicaoTarefas.sucesso.distribuidas", { count: res.atribuidas })
        );
      }
      aoTerminar();
    },
    onError: (erro) => toast.error(mensagemErroDistribuicao(erro)),
  });

  return {
    podeDistribuir,
    operadores: operadoresQuery.data?.operadores ?? [],
    responsaveis: operadoresQuery.data?.responsaveis ?? {},
    operadoresLoading: operadoresQuery.isLoading,
    operadoresErro: operadoresQuery.isError,
    recarregarOperadores: operadoresQuery.refetch,
    atribuir: (tarefaId: string, operadorId: string) =>
      atribuir.mutateAsync({ tarefaId, operadorId }).then(
        () => true,
        () => false
      ),
    atribuindoId: atribuir.isPending ? atribuir.variables?.tarefaId : undefined,
    distribuir: (limite: number) =>
      distribuir.mutateAsync(limite).then(
        () => true,
        () => false
      ),
    distribuindo: distribuir.isPending,
  };
}
