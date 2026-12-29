import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export const useGamificacao = () => {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const queryClient = useQueryClient();

  const {
    data: perfil,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["gamificacao-perfil"],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return null;

      const { data, error } = await supabase
        .from("gamificacao_usuarios")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
  });

  const { data: conquistas } = useQuery({
    queryKey: ["gamificacao-conquistas"],
    queryFn: async () => {
      // Paginado, nao `.limit(500)`: conquista fora da primeira pagina sumia da tela e o usuario
      // ficava sem saber que existia (nem do progresso dela).
      const { linhas } = await buscarPaginado<{
        id: string;
        nome: string;
        descricao: string | null;
        icone: string | null;
        pontos: number;
        ativa: boolean;
        [chave: string]: unknown;
      }>(
        (de, ate) =>
          supabase.from("conquistas_definicoes").select("*").order("id").range(de, ate) as never
      );
      return linhas;
    },
  });

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    const channel = supabase
      .channel(`gamificacao-realtime-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "gamificacao_usuarios", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["gamificacao-perfil"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "conquistas_definicoes", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["gamificacao-conquistas"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, filtroTenant]);

  return {
    perfil,
    conquistas,
    isLoading,
    error,
    refetch,
  };
};
