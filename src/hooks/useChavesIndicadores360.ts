import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Chaves de leitura da porta indicadores-360. O segredo so existe na resposta da emissao:
// a tabela guarda o hash, entao a lista nunca traz a chave de novo.
export interface ChaveIndicadores360 {
  id: string;
  nome: string;
  empresa_id: string | null;
  ativo: boolean;
  expira_em: string | null;
  criado_em: string;
}

export type ChaveEmitida = ChaveIndicadores360 & { chave: string; aviso: string };

const CHAVES_KEY = ["indicadores-360-chaves"] as const;

export function useChavesIndicadores360() {
  const queryClient = useQueryClient();
  const invalidar = () => queryClient.invalidateQueries({ queryKey: CHAVES_KEY });

  const lista = useQuery({
    queryKey: CHAVES_KEY,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("indicadores_360_chaves_listar" as never);
      if (error) throw new Error(error.message);
      const { itens } = data as unknown as { itens: ChaveIndicadores360[] };
      return itens ?? [];
    },
  });

  const emitir = useMutation({
    mutationFn: async (dados: { nome: string; empresaId?: string; expiraEm?: string | null }) => {
      const { data, error } = await supabase.rpc(
        "indicadores_360_chave_emitir" as never,
        {
          p_nome: dados.nome,
          p_empresa_id: dados.empresaId?.trim() || null,
          p_expira_em: dados.expiraEm || null,
        } as never
      );
      if (error) throw new Error(error.message);
      return data as unknown as ChaveEmitida;
    },
    onSuccess: invalidar,
  });

  const revogar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc(
        "indicadores_360_chave_revogar" as never,
        {
          p_id: id,
        } as never
      );
      if (error) throw new Error(error.message);
    },
    onSuccess: invalidar,
  });

  return { ...lista, emitir, revogar };
}
