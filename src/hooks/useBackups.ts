import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { backupService } from "@/services/backupService";

export const BACKUPS_QUERY_KEY = ["backups"] as const;

/** Lista os backups, gera um novo e baixa um existente (link assinado de curta duração). */
export function useBackups() {
  const queryClient = useQueryClient();
  const recarregar = () => queryClient.invalidateQueries({ queryKey: BACKUPS_QUERY_KEY });

  const lista = useQuery({
    queryKey: BACKUPS_QUERY_KEY,
    queryFn: () => backupService.listBackups(),
  });

  // Backup parcial responde erro DEPOIS de gravar o arquivo: recarrega nos dois casos.
  const gerar = useMutation({
    mutationFn: () => backupService.createBackup(),
    onSettled: recarregar,
  });

  const baixar = useMutation({
    mutationFn: async (nome: string) => {
      const url = await backupService.downloadBackup(nome);
      window.location.assign(url);
    },
  });

  return { lista, gerar, baixar };
}
