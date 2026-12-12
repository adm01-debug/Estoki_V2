/** Prefixo unico das rotas de plugin, para nao colidir com rota nativa. */
export const PREFIXO_ROTAS_PLUGIN = "plugins";

export function caminhoDeRotaDePlugin(pluginId: string, rota: string): string {
  const limpa = rota.replace(/^\/+/, "");
  return limpa
    ? `${PREFIXO_ROTAS_PLUGIN}/${pluginId}/${limpa}`
    : `${PREFIXO_ROTAS_PLUGIN}/${pluginId}`;
}

/** Compara `path` declarado com o splat da URL (sem barras nas pontas). */
export function normalizarRota(path: string): string {
  return path.replace(/^\/+|\/+$/g, "");
}
