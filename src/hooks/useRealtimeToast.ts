import { useEffect } from "react";
import { useToast } from "./use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

interface UseRealtimeToastOptions {
  table: string;
  onInsert?: { title: string; description?: string };
  onUpdate?: { title: string; description?: string };
  onDelete?: { title: string; description?: string };
}

export function useRealtimeToast({ table, onInsert, onUpdate, onDelete }: UseRealtimeToastOptions) {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const { toast } = useToast();

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    const channel = supabase
      .channel(`${table}-toast-${Math.random().toString(36).slice(2)}`)
      // F056: topico fixo entre abas. Com o mesmo nome, a segunda aba assumia o canal da
      // primeira, eventos se perdiam e o removeChannel de uma derrubava a outra.
      // Nome unico por montagem (mesmo padrao dos demais hooks de tempo real).
      .on("postgres_changes", { event: "*", schema: "public", table }, (payload) => {
        if (payload.eventType === "INSERT" && onInsert) {
          toast({ title: onInsert.title, description: onInsert.description });
        }
        if (payload.eventType === "UPDATE" && onUpdate) {
          toast({ title: onUpdate.title, description: onUpdate.description });
        }
        if (payload.eventType === "DELETE" && onDelete) {
          toast({
            title: onDelete.title,
            description: onDelete.description,
            variant: "destructive",
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // os callbacks onInsert/onUpdate/onDelete são objetos novos a cada render; reinscreve só por tabela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, toast, filtroTenant]);
}

export default useRealtimeToast;
