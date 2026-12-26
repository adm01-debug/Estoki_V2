import { QueryClient } from "@tanstack/react-query";
import { mutationCache } from "@/lib/mutationCache";

/**
 * Instância única do cache de queries do app.
 *
 * Antes vivia dentro de `AppProviders` (inacessível ao logout) e havia uma
 * segunda instância cópia em `src/lib/queryClient.ts` que ninguém importava.
 * F272: no logout o cache continuava cheio e o próximo operador via os dados
 * do anterior (inclusive de outro tenant) até expirar o gcTime.
 */
export const queryClient = new QueryClient({
  mutationCache,
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: "always",
      networkMode: "offlineFirst",
    },
    mutations: {
      retry: 0,
      networkMode: "online",
    },
  },
});

/** Limpa todo o cache e os caches de mutação (usado no logout). */
export function limparCacheDeQueries() {
  queryClient.clear();
  mutationCache.clear();
}
