import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// E-188: /configuracoes le e grava parametros do sistema. O AppLayout barra anonimo,
// entao a barreira que faltava era a de papel — sem ela qualquer operador logado abria a tela.
const fonte = readFileSync(resolve(process.cwd(), "src/routes/featureRoutes.tsx"), "utf8");

function janelaDaRota(rota: string): string {
  const i = fonte.indexOf(`path="${rota}"`);
  expect(i, `rota ${rota} nao encontrada`).toBeGreaterThan(-1);
  return fonte.slice(i, i + 700);
}

describe("rota de configuracoes", () => {
  it("exige admin ou supervisor", () => {
    expect(janelaDaRota("configuracoes")).toMatch(/allowedRoles=\{\["admin", "supervisor"\]\}/);
  });

  it("mantem a pagina dentro da guarda", () => {
    const bloco = janelaDaRota("configuracoes");
    expect(bloco.indexOf("<ProtectedRoute")).toBeGreaterThan(-1);
    expect(bloco.indexOf("<Configuracoes />")).toBeGreaterThan(bloco.indexOf("<ProtectedRoute"));
  });
});
