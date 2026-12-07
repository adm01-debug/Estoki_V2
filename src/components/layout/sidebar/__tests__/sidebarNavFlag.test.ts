import { describe, it, expect, vi, beforeEach } from "vitest";

// `sidebarNavData` le `envConfig` no topo do modulo: a flag precisa existir antes do import.
const { features } = vi.hoisted(() => ({
  features: { gamification: true, offlineMode: true },
}));
vi.mock("@/config/environment", () => ({ envConfig: { features } }));

import {
  filtrarPorFeature,
  getAllNavItems,
  sidebarGroups,
  sidebarUtilityItems,
} from "../sidebarNavData";

const GAMIFICACAO = "/gamificacao";
const OFFLINE = "/modo-offline";

describe("menu lateral — item que depende de flag de ambiente", () => {
  beforeEach(() => {
    features.gamification = true;
    features.offlineMode = true;
  });

  it("mostra gamificacao e modo offline quando as duas flags estao ligadas", () => {
    const paths = filtrarPorFeature(getAllNavItems()).map((i) => i.path);
    expect(paths).toContain(GAMIFICACAO);
    expect(paths).toContain(OFFLINE);
  });

  it("esconde cada item so pela sua propria flag", () => {
    features.gamification = false;
    const paths = filtrarPorFeature(getAllNavItems()).map((i) => i.path);
    expect(paths).not.toContain(GAMIFICACAO);
    expect(paths).toContain(OFFLINE);

    features.gamification = true;
    features.offlineMode = false;
    const offlineDesligado = filtrarPorFeature(getAllNavItems()).map((i) => i.path);
    expect(offlineDesligado).toContain(GAMIFICACAO);
    expect(offlineDesligado).not.toContain(OFFLINE);
  });

  it("nao mexe em item sem flag declarada", () => {
    features.gamification = false;
    features.offlineMode = false;
    const semFlag = sidebarUtilityItems.filter((i) => !i.feature).map((i) => i.path);
    const mantidos = filtrarPorFeature(sidebarUtilityItems).map((i) => i.path);
    for (const path of semFlag) expect(mantidos).toContain(path);
  });

  it("filtra item de flag dentro dos grupos do acordeao", () => {
    features.gamification = false;
    const itens = sidebarGroups.flatMap((g) => filtrarPorFeature(g.items)).map((i) => i.path);
    expect(itens).not.toContain(GAMIFICACAO);
  });
});
