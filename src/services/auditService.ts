import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import type { Json } from "@/integrations/supabase/types";
import { filtroBuscaAuditoria } from "@/lib/auditoriaFiltros";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "view"
  | "login"
  | "logout"
  | "export"
  | "import"
  | "approve"
  | "reject"
  | "transfer"
  | "adjust"
  | "bulk_create"
  | "error";

export interface AuditLogEntry {
  id: string;
  user_id: string;
  user_email?: string;
  user_nome?: string;
  action: AuditAction;
  entity_type: string;
  entity_id?: string;
  entity_label?: string;
  old_values?: Json;
  new_values?: Json;
  // ip_address e user_agent existem na tabela audit_log mas o RPC log_audit_event
  // nao os preenche — chegam sempre NULL. Lidos via select direto no AuditoriaCriticaPage.
  metadata?: Json;
  created_at: string;
}

export interface AuditFilter {
  action?: string;
  entity_type?: string;
  user_email?: string;
  /** Texto livre: começo do e-mail, da entidade ou do ID. */
  busca?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export const auditService = {
  async getAll(filters: AuditFilter = {}): Promise<{ data: AuditLogEntry[]; count: number }> {
    const {
      action,
      entity_type,
      user_email,
      busca,
      startDate,
      endDate,
      page = 1,
      pageSize = 50,
    } = filters;

    // F377: count("planned") — o COUNT exato varria audit_log inteira a cada pagina.
    let query = supabase.from("audit_log").select("*", { count: "planned" });

    if (action) query = query.eq("action", action);
    if (entity_type) query = query.eq("entity_type", entity_type);
    // Prefixo (nao `%texto%`) para usar o indice audit_log(user_email).
    if (user_email) query = query.ilike("user_email", `${user_email}%`);
    const filtroBusca = filtroBuscaAuditoria(busca);
    if (filtroBusca) query = query.or(filtroBusca);
    if (startDate) query = query.gte("created_at", startDate);
    if (endDate) query = query.lte("created_at", endDate);

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      logger.error("Erro ao buscar logs de auditoria", error);
      throw error;
    }
    return { data: data as AuditLogEntry[], count: count || 0 };
  },

  async log(entry: Omit<AuditLogEntry, "id" | "created_at">): Promise<void> {
    const { error } = await supabase.rpc("log_audit_event", {
      p_action: entry.action,
      p_entity_type: entry.entity_type,
      p_entity_id: entry.entity_id,
      p_entity_label: entry.entity_label,
      p_old_values: entry.old_values,
      p_new_values: entry.new_values,
      p_metadata: entry.metadata,
    });

    if (error) {
      logger.error("Erro ao registrar ação de auditoria", error, { entry });
      throw error;
    }
  },
};
