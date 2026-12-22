import type { QueryClient } from "@tanstack/react-query";

let clienteAtivo: QueryClient | null = null;

/** AppProviders registra o QueryClient unico da arvore para o AuthContext poder limpar no logout. */
export function registrarQueryClient(cliente: QueryClient): void {
  clienteAtivo = cliente;
}

/** F272: cancela consultas em voo e descarta o cache para o proximo login nao herdar dados do anterior. */
export function limparCacheQueries(): void {
  if (!clienteAtivo) return;
  void clienteAtivo.cancelQueries();
  clienteAtivo.clear();
}
