import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

/** Triagens que o usuario logado concluiu hoje. `0` e um zero real; falha vira `isError`. */
export function useMinhasTriagensHoje() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["meu-desempenho", "triagens-hoje", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const inicioDoDia = new Date();
      inicioDoDia.setHours(0, 0, 0, 0);
      const { count, error } = await supabase
        .from("eventos_triagem")
        .select("id", { count: "exact", head: true })
        .eq("operador_id", user!.id)
        .gte("data_fim", inicioDoDia.toISOString());
      if (error) throw error;
      return count ?? null;
    },
  });
}

/** Nivel de gamificacao do usuario logado; `null` quando ele ainda nao tem registro. */
export function useMeuNivel() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["meu-desempenho", "nivel", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gamificacao_usuarios")
        .select("nivel")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data?.nivel ?? null;
    },
  });
}
