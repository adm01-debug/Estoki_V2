/// <reference lib="webworker" />

/**
 * Complemento do service worker gerado pelo `vite-plugin-pwa` (workbox).
 *
 * O `/sw.js` publicado e o do workbox; este arquivo e injetado nele via
 * `workbox.importScripts` (ver vite.config.ts). Traz o que o workbox nao cobre:
 * fila de operacoes offline (`sync-offline-data`) e o fallback `/offline.html`.
 * A fila vem do espelho em IndexedDB (`src/lib/filaOfflineIdb.ts`) porque o
 * service worker nao tem acesso ao `localStorage` da pagina.
 *
 * Nao registrar diretamente: o registro fica em `src/lib/register-sw.ts`.
 */
import {
  gravarFilaOffline,
  lerFilaOffline,
  type ContextoAuthFilaOffline,
  type OperacaoFilaOffline,
  type SnapshotFilaOffline,
} from "@/lib/filaOfflineIdb";

declare const self: ServiceWorkerGlobalScope & {
  importScripts?: (...urls: string[]) => void;
};

const CACHE_NAME = "estoki-wms-v1";

const STATIC_ASSETS = ["/", "/index.html", "/manifest.json"];

// Install
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // API requests - network first
  if (url.pathname.startsWith("/api") || url.hostname.includes("supabase")) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Página (navegação): rede primeiro. Em cache primeiro, uma rota aberta direto (ex.: /auth)
  // ficava presa no HTML da versão antiga e os consertos nunca chegavam ao navegador.
  if (request.mode === "navigate") {
    event.respondWith(paginaDaRede(request));
    return;
  }

  // Static assets - cache first
  event.respondWith(cacheFirst(request));
});

async function cacheFirst(request: Request): Promise<Response> {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response("Offline", { status: 503 });
  }
}

async function paginaDaRede(request: Request): Promise<Response> {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = (await caches.match(request)) ?? (await caches.match("/offline.html"));
    return cached ?? new Response("Offline", { status: 503 });
  }
}

async function networkFirst(request: Request): Promise<Response> {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: "Offline" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}

// Push notifications
self.addEventListener("push", (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body,
    icon: "/icon-192.png",
    badge: "/badge-72.png",
    vibrate: [100, 50, 100],
    data: { url: data.url },
    actions: data.actions || [],
  } as any;

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// Notification click
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clients) => {
      for (const client of clients) {
        if (client.url === url && "focus" in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

// Background sync
interface SyncEvent extends ExtendableEvent {
  tag: string;
}
self.addEventListener("sync", ((event: SyncEvent) => {
  if (event.tag === "sync-offline-data") {
    event.waitUntil(syncOfflineData());
  }
}) as EventListener);

/**
 * Reenvia ao Supabase as operacoes que o app enfileirou enquanto estava
 * offline. O `sync` acorda o SW mesmo com a aba fechada — por isso a fila e o
 * contexto de auth vem do espelho em IndexedDB, nao do `localStorage`.
 * O que falhar continua na fila e a pagina reenvia de novo depois.
 */
async function syncOfflineData(): Promise<void> {
  let snapshot: SnapshotFilaOffline;
  try {
    snapshot = await lerFilaOffline();
  } catch {
    return;
  }
  if (snapshot.ops.length === 0) return;

  const pendentes = await reenviarFila(snapshot.ops, snapshot.auth);
  try {
    await gravarFilaOffline(pendentes, snapshot.auth);
  } catch {
    /* quota/IDB indisponivel: a fila do app continua valendo */
  }
}

async function reenviarFila(
  ops: OperacaoFilaOffline[],
  auth: ContextoAuthFilaOffline | null
): Promise<OperacaoFilaOffline[]> {
  // Sem token nao da para autenticar: devolve tudo intacto e a pagina reenvia.
  if (!auth || !auth.token || !auth.url) return ops;

  const restBase = `${auth.url.replace(/\/$/, "")}/rest/v1`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: auth.anon,
    Authorization: `Bearer ${auth.token}`,
    Prefer: "return=minimal",
  };

  const pendentes: OperacaoFilaOffline[] = [];
  for (const op of ops) {
    try {
      const idLinha = String(op.data?.id ?? "");
      const sufixo = op.type === "insert" || !idLinha ? "" : `?id=eq.${idLinha}`;
      const metodo = op.type === "insert" || !idLinha ? "POST" : "PATCH";
      const resposta = await fetch(`${restBase}/${op.table}${sufixo}`, {
        method: metodo,
        headers,
        body: JSON.stringify(op.data),
      });
      if (!resposta.ok) pendentes.push(op);
    } catch {
      pendentes.push(op);
    }
  }
  return pendentes;
}

export {};
