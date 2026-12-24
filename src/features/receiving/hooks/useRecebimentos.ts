import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { receivingService } from "@/services/receivingService";
import { mensagemDeErro } from "@/lib/erroPermissao";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

export const useRecebimentos = (options?: { enableRealtime?: boolean }) => {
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
      .channel(`receiving-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lotes", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["recebimentos"] });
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
    data: recebimentos,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["recebimentos"],
    queryFn: receivingService.getRecebimentos,
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });

  const createRecebimento = useMutation({
    mutationFn: (novo: any) => {
      if (!novo.produto_id) throw new Error("ID do produto é obrigatório");
      if ((novo.quantidade || novo.quantidade_inicial) <= 0)
        throw new Error("Quantidade deve ser maior que zero");

      const payload = {
        ...novo,
        quantidade_inicial: novo.quantidade || novo.quantidade_inicial,
        quantidade_atual: novo.quantidade || novo.quantidade_atual,
      };
      return receivingService.createRecebimento(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recebimentos"] });
      toast({ title: "Sucesso", description: "Recebimento registrado!" });
    },
    onError: (err) => {
      toast({
        title: "Erro ao registrar recebimento",
        description: mensagemDeErro(err, "registrar recebimento"),
        variant: "destructive",
      });
    },
  });

  return { recebimentos, isLoading, error, refetch, createRecebimento };
};
