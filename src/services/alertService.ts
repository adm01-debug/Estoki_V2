import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { Database } from "@/integrations/supabase/types";

export interface Alert {
  id: string;
  tipo: string;
  titulo: string;
  mensagem: string;
  lida: boolean;
  created_at: string;
  referencia_id: string | null;
  referencia_tipo: string | null;
  user_id: string | null;
}

type NotificacaoInsert = Database["public"]["Tables"]["notificacoes"]["Insert"];
type NotificacaoUpdate = Database["public"]["Tables"]["notificacoes"]["Update"];

export const alertService = {
  async getAlerts(limit = 50): Promise<Alert[]> {
    try {
      const { data, error } = await supabase
        .from("notificacoes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []) as unknown as Alert[];
    } catch (error) {
      logger.error("Erro ao buscar alertas", error, { limit });
      throw error;
    }
  },

  async markAsRead(id: string): Promise<void> {
    try {
      const resultado = await supabase
        .from("notificacoes")
        .update({ lida: true } as NotificacaoUpdate)
        .eq("id", id)
        .select("id");

      exigirLinhaAfetada(resultado, "marcar o alerta como lido");
      logger.debug("Alerta marcado como lido", { id });
    } catch (error) {
      logger.error("Erro ao marcar alerta como lido", error, { id });
      throw error;
    }
  },

  async createAlert(alert: Omit<Alert, "id" | "created_at" | "lida">): Promise<Alert> {
    try {
      const { data, error } = await supabase
        .from("notificacoes")
        .insert({ ...alert, lida: false } as NotificacaoInsert)
        .select()
        .single();

      if (error) throw error;
      logger.info("Alerta criado com sucesso", { alert: data.id });
      return data as unknown as Alert;
    } catch (error) {
      logger.error("Erro ao criar alerta", error, { alert });
      throw error;
    }
  },
};
