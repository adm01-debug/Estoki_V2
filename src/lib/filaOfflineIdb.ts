/**
 * Espelho em IndexedDB da fila de operacoes offline (`localStorage["wms-pending-ops"]`).
 *
 * Existe por um motivo concreto: o service worker NAO tem `localStorage`. Sem
 * este espelho, o `sync` do SW (que acorda com a aba fechada — o caso de uso
 * real) nao enxergava a fila e nunca reenviava nada.
 *
 * Guarda tambem o contexto de autenticacao (url, anon key e access token) que
 * o SW precisa para falar com o PostgREST sem poder ler a sessao do cliente.
 */

export const BANCO_FILA_OFFLINE = "estoki-offline";
export const STORE_FILA_OFFLINE = "fila";
export const CHAVE_SNAPSHOT_FILA = "snapshot";

export interface OperacaoFilaOffline {
  table: string;
  type: "insert" | "update";
  data: Record<string, unknown>;
  id?: number;
  createdAt?: string;
}

export interface ContextoAuthFilaOffline {
  url: string;
  anon: string;
  token: string;
}

export interface SnapshotFilaOffline {
  ops: OperacaoFilaOffline[];
  auth: ContextoAuthFilaOffline | null;
  atualizadoEm: number;
}

const VAZIO: SnapshotFilaOffline = { ops: [], auth: null, atualizadoEm: 0 };

function abrirBanco(): Promise<IDBDatabase> {
  return new Promise((resolver, rejeitar) => {
    if (typeof indexedDB === "undefined") {
      rejeitar(new Error("IndexedDB indisponivel"));
      return;
    }
    const requisicao = indexedDB.open(BANCO_FILA_OFFLINE, 1);
    requisicao.onupgradeneeded = () => {
      const banco = requisicao.result;
      if (!banco.objectStoreNames.contains(STORE_FILA_OFFLINE)) {
        banco.createObjectStore(STORE_FILA_OFFLINE);
      }
    };
    requisicao.onsuccess = () => resolver(requisicao.result);
    requisicao.onerror = () => rejeitar(requisicao.error ?? new Error("falha ao abrir IndexedDB"));
  });
}

export async function gravarFilaOffline(
  ops: OperacaoFilaOffline[],
  auth: ContextoAuthFilaOffline | null
): Promise<void> {
  const banco = await abrirBanco();
  try {
    const snapshot: SnapshotFilaOffline = { ops, auth, atualizadoEm: Date.now() };
    await new Promise<void>((resolver, rejeitar) => {
      const transacao = banco.transaction(STORE_FILA_OFFLINE, "readwrite");
      transacao.objectStore(STORE_FILA_OFFLINE).put(snapshot, CHAVE_SNAPSHOT_FILA);
      transacao.oncomplete = () => resolver();
      transacao.onerror = () => rejeitar(transacao.error ?? new Error("falha ao gravar fila"));
    });
  } finally {
    banco.close();
  }
}

export async function lerFilaOffline(): Promise<SnapshotFilaOffline> {
  const banco = await abrirBanco();
  try {
    const snapshot = await new Promise<SnapshotFilaOffline | undefined>((resolver, rejeitar) => {
      const transacao = banco.transaction(STORE_FILA_OFFLINE, "readonly");
      const pedido = transacao.objectStore(STORE_FILA_OFFLINE).get(CHAVE_SNAPSHOT_FILA);
      pedido.onsuccess = () => resolver(pedido.result as SnapshotFilaOffline | undefined);
      pedido.onerror = () => rejeitar(pedido.error ?? new Error("falha ao ler fila"));
    });
    if (!snapshot || !Array.isArray(snapshot.ops)) return VAZIO;
    return {
      ops: snapshot.ops,
      auth: snapshot.auth ?? null,
      atualizadoEm: snapshot.atualizadoEm ?? 0,
    };
  } finally {
    banco.close();
  }
}
