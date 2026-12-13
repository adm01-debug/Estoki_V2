import { Box, ClipboardList, Package, Puzzle, Settings, Truck, Warehouse } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NavItem, SidebarGroup } from "@/components/layout/sidebar/sidebarNavData";
import type { AppRole } from "@/services/authService";
import { usePluginContribuicoes, type PluginRole } from "./permissaoDeRota";
import { caminhoDeRotaDePlugin } from "./rotas";

/** Icones que um plugin pode pedir por nome; nome desconhecido vira `Puzzle`. */
const ICONES: Record<string, LucideIcon> = {
  package: Package,
  estoque: Warehouse,
  warehouse: Warehouse,
  box: Box,
  truck: Truck,
  clipboard: ClipboardList,
  settings: Settings,
};

export function iconeDePlugin(nome?: string): LucideIcon {
  return (nome && ICONES[nome.toLowerCase()]) || Puzzle;
}

/** Converte um `nav` de plugin no `NavItem` que a sidebar sabe desenhar. */
export function navItemDePlugin(
  pluginId: string,
  pluginName: string,
  item: { label: string; path: string; icon?: string; requiresRole?: PluginRole }
): NavItem {
  return {
    path: `/${caminhoDeRotaDePlugin(pluginId, item.path)}`,
    icon: iconeDePlugin(item.icon),
    label: item.label,
    allowedRoles: item.requiresRole ? ([item.requiresRole] as AppRole[]) : undefined,
    tour: `plugin:${pluginId}:${pluginName}`,
  };
}

/**
 * Grupo de menu "Plugins" no acordeao da sidebar. Vazio (grupo ausente)
 * quando nao ha plugin ativo com `nav`, entao a sidebar de hoje nao muda.
 */
export function useGruposDePlugins(): SidebarGroup[] {
  const contribuicoes = usePluginContribuicoes();
  const itens = contribuicoes.flatMap((c) =>
    c.nav.map((item) => navItemDePlugin(c.pluginId, c.pluginName, item))
  );
  if (itens.length === 0) return [];
  return [{ label: "Plugins", icon: Puzzle, items: itens }];
}
