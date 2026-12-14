import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface WebhookEvent {
  id: string;
  source: string;
  external_id: string | null;
  event_type: string;
  payload: unknown;
  processed_at: string | null;
  created_at: string;
  status?: "recebido" | "processado" | "erro" | "ignorado" | null;
  erro?: string | null;
  tentativas?: number | null;
}

const PAGE_SIZE = 50;

/**
 * E-042: tela admin de webhook_events (E-028). Leitura só — a tabela é escrita
 * exclusivamente por edge function via service_role, nunca pelo cliente.
 */
export function useWebhookEvents(page: number) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["webhook-events", page],
    queryFn: async () => {
      const from = (page - 1) * PAGE_SIZE;
      const { data, error, count } = await supabase
        .from("webhook_events")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, from + PAGE_SIZE - 1);
      if (error) throw error;
      return { eventos: (data ?? []) as WebhookEvent[], total: count ?? 0 };
    },
  });

  return {
    eventos: data?.eventos ?? [],
    total: data?.total ?? 0,
    pageSize: PAGE_SIZE,
    isLoading,
    isError,
    refetch,
  };
}

/**
 * E-043: reenvio administrativo. A edge webhook-replay le o evento com service_role,
 * recusa replay de evento ja concluido (409) e reenvia o payload cru assinado para o
 * handler da origem. A guarda de papel (admin do tenant) fica na propria edge.
 */
export async function reprocessarEvento(eventId: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke("webhook-replay", {
    body: { event_id: eventId },
  });
  if (error) throw error;
  if (data?.error) throw new Error(String(data.error));
}
