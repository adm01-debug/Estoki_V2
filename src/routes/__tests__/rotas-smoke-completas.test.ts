import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * F261: a lista de rotas do smoke e2e (`tests/e2e/routes-smoke.spec.ts`) e mantida a mao. Rota nova
 * no router nao entrava no smoke e ficava sem cobertura nenhuma. Este teste deriva as rotas do
 * proprio codigo do router e falha quando o smoke fica para tras.
 *
 * Nao substitui o smoke: garante que ele cobre tudo que o router declara.
 */

const RAIZ = path.resolve(__dirname, "../../..");
const ARQUIVOS_DO_ROUTER = [
  "src/App.tsx",
  "src/routes/publicRoutes.tsx",
  "src/routes/adminRoutes.tsx",
  "src/routes/wmsRoutes.tsx",
  "src/routes/analyticsRoutes.tsx",
  "src/routes/featureRoutes.tsx",
];

function rotasDoRouter(): string[] {
  const encontradas = new Set<string>();
  for (const relativo of ARQUIVOS_DO_ROUTER) {
    const arquivo = path.join(RAIZ, relativo);
    if (!fs.existsSync(arquivo)) continue;
    const fonte = fs.readFileSync(arquivo, "utf8");
    for (const achado of fonte.matchAll(/path="([^"]+)"/g)) {
      const declarada = achado[1];
      // Rotas dinamicas (`:id`) e curinga (`*`) nao entram no smoke: precisam de parametro real.
      if (declarada.includes(":") || declarada.includes("*")) continue;
      encontradas.add(declarada.startsWith("/") ? declarada : `/${declarada}`);
    }
  }
  return [...encontradas].sort();
}

function rotasDoSmoke(): string[] {
  const espec = path.join(RAIZ, "tests/e2e/routes-smoke.spec.ts");
  const fonte = fs.readFileSync(espec, "utf8");
  const lista = new Set<string>();
  for (const achado of fonte.matchAll(/^\s*"(\/[^"]*)",?$/gm)) lista.add(achado[1]);
  return [...lista].sort();
}

describe("smoke de rotas (F261)", () => {
  it("cobre toda rota estatica declarada no router", () => {
    const doRouter = rotasDoRouter();
    const doSmoke = new Set(rotasDoSmoke());
    expect(doRouter.length).toBeGreaterThan(80);
    const faltando = doRouter.filter((rota) => !doSmoke.has(rota));
    expect(faltando, `rotas do router fora do smoke: ${faltando.join(", ")}`).toEqual([]);
  });

  it("nao lista rota que o router nao declara", () => {
    const doRouter = new Set(rotasDoRouter());
    const orfas = rotasDoSmoke().filter((rota) => !doRouter.has(rota));
    expect(orfas, `rotas do smoke sem correspondencia no router: ${orfas.join(", ")}`).toEqual([]);
  });
});
