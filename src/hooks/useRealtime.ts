import { useEffect, useRef } from "react";
import { logger } from "@/utils/logger";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

export const useRealtime = (table: string, queryKey: string[]) => {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const queryClient = useQueryClient();

  const queryKeyRef = useRef(queryKey);
  queryKeyRef.current = queryKey;

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    const channelId = `${table}-realtime-${queryKey.join("-")}`;
    const channel = supabase
      .channel(channelId)
      .on("postgres_changes", { event: "*", schema: "public", table }, () => {
        queryClient.invalidateQueries({ queryKey: queryKeyRef.current });
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          logger.debug(`Subscribed to realtime changes for ${table}`);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
    // reinscreve quando a tabela ou o tenant muda; queryKey é usado só na invalidação
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, queryClient, filtroTenant]);
};
