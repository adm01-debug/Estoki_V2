import { registrarRotaRecente } from "../useRecentRoutes";

/** U-028: a pilha de recentes não duplica, mantém a mais nova na frente e persiste. */
describe("registrarRotaRecente", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("empilha a mais recente primeiro, sem repetir rota", () => {
    registrarRotaRecente({ path: "/estoque", label: "Estoque" });
    registrarRotaRecente({ path: "/picking", label: "Picking" });
    registrarRotaRecente({ path: "/estoque", label: "Estoque" });

    const salvo = JSON.parse(localStorage.getItem("rotas_recentes") ?? "[]");
    expect(salvo.map((r: { path: string }) => r.path)).toEqual(["/estoque", "/picking"]);
  });

  it("limita a pilha a 6 entradas", () => {
    for (let i = 0; i < 9; i += 1) {
      registrarRotaRecente({ path: `/rota-${i}`, label: `Rota ${i}` });
    }
    const salvo = JSON.parse(localStorage.getItem("rotas_recentes") ?? "[]");
    expect(salvo).toHaveLength(6);
    expect(salvo[0].path).toBe("/rota-8");
  });

  it("ignora registro sem rótulo", () => {
    registrarRotaRecente({ path: "/sem-rotulo", label: "" });
    expect(localStorage.getItem("rotas_recentes")).toBeNull();
  });
});
