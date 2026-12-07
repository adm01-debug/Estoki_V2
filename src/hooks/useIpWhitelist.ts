import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ipWhitelistService } from "@/services/ipWhitelistService";

const CHAVE = ["ip-whitelist"];

export function useIpWhitelist() {
  const qc = useQueryClient();
  const invalidar = () => qc.invalidateQueries({ queryKey: CHAVE });
  const lista = useQuery({ queryKey: CHAVE, queryFn: () => ipWhitelistService.listar() });
  const criar = useMutation({ mutationFn: ipWhitelistService.criar, onSuccess: invalidar });
  const alternar = useMutation({
    mutationFn: (v: { id: string; ativo: boolean }) => ipWhitelistService.alternar(v.id, v.ativo),
    onSuccess: invalidar,
  });
  const excluir = useMutation({ mutationFn: ipWhitelistService.excluir, onSuccess: invalidar });
  return { lista, criar, alternar, excluir };
}
