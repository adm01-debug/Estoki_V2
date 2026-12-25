import { supabase } from "@/integrations/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Filtro do canal realtime por tenant (F241). Sem `filter`, a assinatura entrega toda linha da
 * tabela que passe na RLS — RLS filtra por linha, nao por evento, e quem atende mais de uma
 * unidade recarregava a tela com a mudanca da outra. Sem tenant (fora do provider) devolve
 * objeto vazio e a RLS continua decidindo sozinha.
 */
export function filtroRealtimePorTenant(
  tenantId: string | null | undefined
): Record<string, string> {
  return tenantId ? { tenant_id: `eq.${tenantId}` } : {};
}

export const createRealtimeChannel = (
  channelName: string,
  table: string,
  callback: () => void
): RealtimeChannel => {
  return supabase
    .channel(channelName)
    .on("postgres_changes", { event: "*", schema: "public", table }, callback)
    .subscribe();
};

export const removeChannel = (channel: RealtimeChannel) => {
  supabase.removeChannel(channel);
};
