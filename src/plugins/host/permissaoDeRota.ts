import { useSyncExternalStore } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { pluginRegistry } from "../registry";
import type { EstokiPlugin } from "../sdk";

export type PluginRole = "admin" | "supervisor" | "operador";

export interface ContribuicaoDePlugin {
  pluginId: string;
  pluginName: string;
  /** Itens de menu que o papel atual alcanca. */
  nav: NonNullable<EstokiPlugin["nav"]>;
  /** Rotas que o papel atual alcanca. */
  routes: NonNullable<EstokiPlugin["routes"]>;
  /** Widgets de dashboard (o SDK nao declara papel para widget). */
  widgets: NonNullable<EstokiPlugin["widgets"]>;
}

const VAZIO: ContribuicaoDePlugin[] = [];

/**
 * Contribuicoes dos plugins ATIVOS (menu, rotas e widgets), filtrando pelos
 * papeis que o usuario atual alcanca. Item de plugin passa pela mesma regra de
 * papel do menu nativo — senao o plugin abriria um beco sem saida "Acesso
 * Negado", que e exatamente o que a etapa 112 fechou.
 */
export function usePluginContribuicoes(): ContribuicaoDePlugin[] {
  const { canAccess, role } = useAuth();
  const ativos = useSyncExternalStore(pluginRegistry.subscribe, pluginRegistry.active, () => VAZIO);

  return ativos.map((plugin) => {
    const permite = (requerido?: PluginRole) =>
      !requerido || (role ? canAccess([requerido]) : false);
    return {
      pluginId: plugin.id,
      pluginName: plugin.name,
      nav: (plugin.nav ?? []).filter((item) => permite(item.requiresRole)),
      routes: (plugin.routes ?? []).filter((rota) => permite(rota.requiresRole)),
      widgets: plugin.widgets ?? [],
    };
  });
}
