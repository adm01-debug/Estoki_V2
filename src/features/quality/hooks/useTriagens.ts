import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { qualityService } from "@/services/qualityService";
import type { Database } from "@/integrations/supabase/types";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

type TriagemUpdate = Database["public"]["Tables"]["eventos_triagem"]["Update"];

export const useTriagens = (options?: { enableRealtime?: boolean }) => {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    if (!options?.enableRealtime) return;

    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
      subscriptionRef.current = null;
    }

    subscriptionRef.current = supabase
      .channel(`triagem-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "eventos_triagem", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["triagens"] });
        }
      )
      .subscribe();

    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  }, [options?.enableRealtime, queryClient, filtroTenant]);

  const {
    data: triagens = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["triagens"],
    queryFn: qualityService.getAll,
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });

  const createTriagem = useMutation({
    mutationFn: qualityService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["triagens"] });
      toast({ title: "Sucesso", description: "Triagem iniciada!" });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao iniciar triagem", variant: "destructive" });
    },
  });

  const updateTriagem = useMutation({
    mutationFn: async ({ id, ...dados }: TriagemUpdate & { id: string }) => {
      return qualityService.update(id, dados);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["triagens"] });
      toast({ title: "Sucesso", description: "Triagem atualizada!" });
    },
  });

  return { triagens, isLoading, error, refetch, createTriagem, updateTriagem };
};
