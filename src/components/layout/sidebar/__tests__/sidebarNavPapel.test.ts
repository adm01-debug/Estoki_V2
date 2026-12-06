import { describe, it, expect } from "vitest";
import {
  filtrarPorPapel,
  filtrarGruposPorPapel,
  getAllNavItems,
  sidebarGroups,
  sidebarMainItems,
} from "../sidebarNavData";

// Rotas que a etapa 112 fechou para admin/supervisor e que tem item no menu:
// o item precisa desaparecer para o operador, senao o menu vira beco sem saida.
const FECHADAS = [
  "/armazens",
  "/categorias",
  "/clientes",
  "/dashboard-gerencial",
  "/dashboard-realtime",
  "/import-export",
  "/inventario",
  "/inventory",
  "/pedidos",
  "/transportadoras",
];

describe("menu lateral — itens de rota fechada por papel", () => {
  it("esconde do operador todo item cuja rota exige admin/supervisor", () => {
    const visiveis = filtrarPorPapel(getAllNavItems(), "operador").map((i) => i.path);
    for (const path of FECHADAS) {
      expect(visiveis).not.toContain(path);
    }
  });

  it("mantem esses itens para supervisor e admin", () => {
    for (const papel of ["supervisor", "admin"]) {
      const visiveis = filtrarPorPapel(getAllNavItems(), papel).map((i) => i.path);
      for (const path of FECHADAS) {
        expect(visiveis).toContain(path);
      }
    }
  });

  it("nao esconde nada enquanto o papel ainda e desconhecido", () => {
    expect(filtrarPorPapel(sidebarMainItems, null)).toHaveLength(sidebarMainItems.length);
    expect(filtrarGruposPorPapel(sidebarGroups, null)).toHaveLength(sidebarGroups.length);
  });

  it("filtra dentro dos grupos do acordeao sem perder grupo que ainda tem item", () => {
    const grupos = filtrarGruposPorPapel(sidebarGroups, "operador");
    const cadastros = grupos.find((g) => g.label === "Cadastros");
    expect(cadastros).toBeDefined();
    expect(cadastros?.items.map((i) => i.path)).not.toContain("/categorias");
    expect(cadastros?.items.map((i) => i.path)).toContain("/produtos");
  });
});
