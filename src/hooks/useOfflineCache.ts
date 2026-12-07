import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { pedirSyncFilaOffline } from "@/lib/register-sw";
import {
  gravarFilaOffline,
  type ContextoAuthFilaOffline,
  type OperacaoFilaOffline,
} from "@/lib/filaOfflineIdb";

const PENDING_OPS_KEY = "wms-pending-ops";

/**
 * Contexto que o service worker precisa para reenviar a fila sem a aba aberta.
 * O SW nao le `localStorage` nem `import.meta.env`; `client.ts` publica url e
 * anon key no storage e o token vem da sessao atual.
 */
async function contextoParaServiceWorker(): Promise<ContextoAuthFilaOffline | null> {
  try {
    const url = localStorage.getItem("estoki-supabase-url");
    const anon = localStorage.getItem("estoki-supabase-anon");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!url || !anon || !token) return null;
    return { url, anon, token };
  } catch {
    return null;
  }
}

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

  const queueOfflineOp = useCallback(
    async (operation: { table: string; type: "insert" | "update"; data: any }) => {
      const ops = JSON.parse(localStorage.getItem(PENDING_OPS_KEY) || "[]");
      ops.push({ ...operation, id: Date.now(), createdAt: new Date().toISOString() });
      localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(ops));
      setPendingOps(ops.length);
      void gravarFilaOffline(ops, await contextoParaServiceWorker());
      void pedirSyncFilaOffline();
    },
    []
  );

  const syncPendingOps = useCallback(async () => {
    const ops = JSON.parse(localStorage.getItem(PENDING_OPS_KEY) || "[]");
    if (ops.length === 0) return;

    const remaining: OperacaoFilaOffline[] = [];
    for (const op of ops) {
      try {
        if (op.type === "insert") {
          await supabase.from(op.table as any).insert(op.data as any);
        } else if (op.type === "update") {
          await supabase
            .from(op.table as any)
            .update(op.data as any)
            .eq("id", op.data.id);
        }
      } catch {
        remaining.push(op);
      }
    }
    localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(remaining));
    setPendingOps(remaining.length);
    void gravarFilaOffline(remaining, await contextoParaServiceWorker());
  }, []);

  return { isOnline, pendingOps, cacheData, getCachedData, queueOfflineOp, syncPendingOps };
}
