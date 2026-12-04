import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";
import { useAuth } from "@/contexts/AuthContext";
import { auditService } from "@/services/auditService";
import type { AuditLogEntry, AuditAction, AuditFilter } from "@/services/auditService";

export type { AuditLogEntry, AuditAction };

export function useAuditLog(filters: AuditFilter = { pageSize: 200 }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["audit-logs", filters],
    queryFn: () => auditService.getAll(filters),
  });

  const logs = data?.data || [];

  const logAction = useMutation({
    mutationFn: async (entry: Omit<AuditLogEntry, "id" | "created_at" | "user_id">) => {
      if (!user) return;

      const newEntry: Omit<AuditLogEntry, "id" | "created_at"> = {
        ...entry,
        user_id: user.id,
      };

      return auditService.log(newEntry);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
    // Sem isto, uma falha de auditoria (RLS, permissao, rede) some em silencio
    // e a trilha fica com buraco sem ninguem perceber.
    onError: (error: unknown) => {
      toast.error(
        `Falha ao registrar auditoria: ${error instanceof Error ? error.message : String(error)}`
      );
    },
  });

  const log = {
    create: (entityType: string, entityId: string, entityLabel?: string, newValues?: Json) =>
      logAction.mutate({
        action: "create",
        entity_type: entityType,
        entity_id: entityId,
        entity_label: entityLabel,
        new_values: newValues,
      }),
    update: (entityType: string, entityId: string, oldValues?: Json, newValues?: Json) =>
      logAction.mutate({
        action: "update",
        entity_type: entityType,
        entity_id: entityId,
        old_values: oldValues,
        new_values: newValues,
      }),
    delete: (entityType: string, entityId: string, entityLabel?: string) =>
      logAction.mutate({
        action: "delete",
        entity_type: entityType,
        entity_id: entityId,
        entity_label: entityLabel,
      }),
    view: (entityType: string, entityId?: string) =>
      logAction.mutate({ action: "view", entity_type: entityType, entity_id: entityId }),
    export: (entityType: string, metadata?: Json) =>
      logAction.mutate({ action: "export", entity_type: entityType, metadata }),
    login: () => logAction.mutate({ action: "login", entity_type: "session" }),
    logout: () => logAction.mutate({ action: "logout", entity_type: "session" }),
    custom: (action: AuditAction, entityType: string, metadata?: Json) =>
      logAction.mutate({ action, entity_type: entityType, metadata }),
  };

  const getStats = () => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const logsHoje = Array.isArray(logs) ? logs.filter((l) => new Date(l.created_at) >= hoje) : [];
    const actionCounts: Record<string, number> = {};
    const entityCounts: Record<string, number> = {};

    if (Array.isArray(logs)) {
      logs.forEach((l) => {
        actionCounts[l.action] = (actionCounts[l.action] || 0) + 1;
        entityCounts[l.entity_type] = (entityCounts[l.entity_type] || 0) + 1;
      });
    }

    return {
      total: data?.count || logs.length,
      hoje: logsHoje.length,
      porAcao: actionCounts,
      porEntidade: entityCounts,
    };
  };

  return {
    logs,
    isLoading,
    isError,
    refetch,
    log,
    getStats,
    count: data?.count || 0,
    loading: isLoading,
  };
}
