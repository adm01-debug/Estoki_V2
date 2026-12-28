import { useState, useEffect, useCallback, useRef } from "react";
import { logger } from "@/utils/logger";

/**
 * Conexao IndexedDB de vida unica por (dbName, storeName).
 *
 * F418: o cleanup antigo fechava `db` do render em que o efeito rodou — sempre
 * null, porque a conexao so existe depois do `onsuccess`. A conexao vive numa
 * ref para que o cleanup feche a que foi realmente aberta.
 */
export function useIndexedDB(dbName: string, storeName: string) {
  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const dbRef = useRef<IDBDatabase | null>(null);

  useEffect(() => {
    let cancelado = false;
    const request = indexedDB.open(dbName, 1);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) {
        request.result.createObjectStore(storeName, { keyPath: "id" });
      }
    };
    request.onerror = () => {
      const erro = request.error ?? new Error(`Falha ao abrir o banco ${dbName}`);
      logger.error("Erro ao abrir IndexedDB", erro, { dbName, storeName });
      if (!cancelado) setError(erro);
    };
    request.onsuccess = () => {
      if (cancelado) {
        // cleanup ja rodou: fecha imediatamente para nao vazar a conexao
        request.result.close();
        return;
      }
      dbRef.current = request.result;
      setDb(request.result);
    };

    return () => {
      cancelado = true;
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, [dbName, storeName]);

  const get = useCallback(
    async (id: string) => {
      if (!db) return null;
      return new Promise<unknown>((resolve) => {
        const tx = db.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).get(id);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          logger.error("Erro ao ler do IndexedDB", req.error, { storeName });
          resolve(null);
        };
      });
    },
    [db, storeName]
  );

  const set = useCallback(
    async (data: unknown) => {
      if (!db) return false;
      return new Promise<boolean>((resolve) => {
        const tx = db.transaction(storeName, "readwrite");
        const req = tx.objectStore(storeName).put(data);
        req.onsuccess = () => resolve(true);
        req.onerror = () => {
          logger.error("Erro ao gravar no IndexedDB", req.error, { storeName });
          resolve(false);
        };
      });
    },
    [db, storeName]
  );

  const remove = useCallback(
    async (id: string) => {
      if (!db) return false;
      return new Promise<boolean>((resolve) => {
        const tx = db.transaction(storeName, "readwrite");
        const req = tx.objectStore(storeName).delete(id);
        req.onsuccess = () => resolve(true);
        req.onerror = () => {
          logger.error("Erro ao remover do IndexedDB", req.error, { storeName });
          resolve(false);
        };
      });
    },
    [db, storeName]
  );

  return { get, set, remove, isReady: !!db, error };
}
