import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  assinarOpsPendentes,
  enfileirarOp,
  listarOpsPendentes,
  sincronizarOpsPendentes,
} from "@/lib/offlineQueue";
import { pedirSyncFilaOffline } from "@/lib/register-sw";
import {
  gravarFilaOffline,
  type ContextoAuthFilaOffline,
  type OperacaoFilaOffline,
} from "@/lib/filaOfflineIdb";

/**
 * A fila oficial e a de `offlineQueue` (localStorage, V064). O IndexedDB existe so
 * como espelho para o service worker reenviar com a aba fechada (ele nao le localStorage).
 */
async function espelharFilaNoServiceWorker(): Promise<void> {
  try {
    const ops: OperacaoFilaOffline[] = listarOpsPendentes()
      .filter((op) => op.type !== "rpc")
      .map((op) => ({
        table: op.table,
        type: op.type as OperacaoFilaOffline["type"],
        data: op.data,
        id: op.id,
        createdAt: op.createdAt,
      }));
    await gravarFilaOffline(ops, await contextoParaServiceWorker());
    pedirSyncFilaOffline();
  } catch {
    // Sem IndexedDB/service worker: a fila do localStorage continua valendo.
  }
}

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

  // V064: a fila saiu para `@/lib/offlineQueue` para que servicos fora de
  // componente (movimentacaoService) tambem consigam enfileirar.
  useEffect(() => assinarOpsPendentes(setPendingOps), []);

  const queueOfflineOp = useCallback(
    async (operation: { table: string; type: "insert" | "update"; data: any }) => {
      const total = await enfileirarOp(operation);
      setPendingOps(total);
      void espelharFilaNoServiceWorker();
    },
    []
  );

  const syncPendingOps = useCallback(async () => {
    const restantes = await sincronizarOpsPendentes();
    setPendingOps(restantes);
    void espelharFilaNoServiceWorker();
  }, []);

  return { isOnline, pendingOps, cacheData, getCachedData, queueOfflineOp, syncPendingOps };
}
