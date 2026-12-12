import { describe, it, expect, beforeEach, vi } from "vitest";
import { pluginRegistry } from "../registry";
import { definePlugin } from "../sdk";
import { PluginHostPage } from "../host/PluginHostPage";
import { caminhoDeRotaDePlugin } from "../host/rotas";
import { navItemDePlugin, iconeDePlugin } from "../host/menu";
import { eventosPlugin } from "../host/eventos";

const spyLog = vi.fn();

function pluginComNav() {
  return definePlugin({
    id: "com.teste.menu",
    name: "Menu de teste",
    version: "1.0.0",
    minHostVersion: "1.0.0",
    permissions: ["read:estoque"],
    nav: [
      { label: "Relatorio", path: "/relatorio", icon: "package", requiresRole: "admin" },
      { label: "Painel", path: "painel" },
    ],
    routes: [{ path: "/relatorio", element: null as never }],
    on: {
      "estoque.ajustado": (evt, ctx) => {
        ctx.log("info", `ajuste ${evt.payload.delta}`, { produtoId: evt.payload.produtoId });
      },
    },
  });
}

describe("Plugin host", () => {
  beforeEach(async () => {
    pluginRegistry.reset();
    spyLog.mockClear();
    pluginRegistry.setContextFactory(() => ({
      version: "1.0.0",
      tenantId: "t1",
      userId: "u1",
      toast: () => {},
      invoke: async () => ({}) as never,
      query: async () => ({}) as never,
      log: (level, msg, meta) => spyLog(level, msg, meta),
    }));
    pluginRegistry.register(pluginComNav());
    await pluginRegistry.activate("com.teste.menu");
  });

  it("monta caminho da rota dentro do prefixo de plugin", () => {
    expect(caminhoDeRotaDePlugin("com.teste.menu", "/relatorio")).toBe(
      "plugins/com.teste.menu/relatorio"
    );
    expect(caminhoDeRotaDePlugin("com.teste.menu", "painel")).toBe(
      "plugins/com.teste.menu/painel"
    );
  });

  it("converte nav de plugin em item de sidebar com papel e icone", () => {
    const item = navItemDePlugin("com.teste.menu", "Menu de teste", {
      label: "Relatorio",
      path: "/relatorio",
      icon: "package",
      requiresRole: "admin",
    });
    expect(item.path).toBe("/plugins/com.teste.menu/relatorio");
    expect(item.allowedRoles).toEqual(["admin"]);
    expect(iconeDePlugin("naoexiste")).toBe(iconeDePlugin(undefined));
  });

  it("entrega evento de dominio ao handler do plugin ativo", async () => {
    eventosPlugin.estoqueAjustado("produto-1", -3);
    await vi.waitFor(() => expect(spyLog).toHaveBeenCalled());
    expect(spyLog).toHaveBeenCalledWith("info", "ajuste -3", { produtoId: "produto-1" });
  });

  it("PluginHostPage existe como componente de rota", () => {
    expect(typeof PluginHostPage).toBe("function");
  });
});