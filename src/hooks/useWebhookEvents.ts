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
