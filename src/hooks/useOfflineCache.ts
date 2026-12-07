import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { assinarOpsPendentes, enfileirarOp, sincronizarOpsPendentes } from "@/lib/offlineQueue";

export function useOfflineCache() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingOps, setPendingOps] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    const online = () => {
      setIsOnline(true);
      syncPendingOps();
    };
    const offline = () => setIsOnline(false);

    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
    // registra listeners uma vez na montagem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cacheData = useCallback(async (key: string, data: unknown) => {
    try {
      localStorage.setItem(`wms-cache-${key}`, JSON.stringify({ data, timestamp: Date.now() }));
    } catch {
      // Storage full
    }
  }, []);

  const getCachedData = useCallback(<T>(key: string, maxAgeMs = 1000 * 60 * 30): T | null => {
    try {
      const item = localStorage.getItem(`wms-cache-${key}`);
      if (!item) return null;
      const parsed = JSON.parse(item);
      if (Date.now() - parsed.timestamp > maxAgeMs) return null;
      return parsed.data as T;
    } catch {
      return null;
    }
  }, []);

  // V064: a fila saiu para `@/lib/offlineQueue` para que servicos fora de
  // componente (movimentacaoService) tambem consigam enfileirar.
  useEffect(() => assinarOpsPendentes(setPendingOps), []);

  const queueOfflineOp = useCallback(
    async (operation: { table: string; type: "insert" | "update"; data: any }) => {
      const total = await enfileirarOp(operation);
      setPendingOps(total);
    },
    []
  );

  const syncPendingOps = useCallback(async () => {
    const restantes = await sincronizarOpsPendentes();
    setPendingOps(restantes);
  }, []);

  return { isOnline, pendingOps, cacheData, getCachedData, queueOfflineOp, syncPendingOps };
}
