import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const RAIZ = resolve(__dirname, "../../../..");
const ARQUIVO = resolve(RAIZ, "src/components/admin/AuditoriaEnterpriseViewer.tsx");

/**
 * Guard permanente: todo caminho `src/...` citado no relatorio de auditoria
 * tem de existir no repositorio. A tabela ja apontou 11 arquivos inexistentes.
 * A regex aceita acento (ex.: src/pages/EnderecamentoAutomatico.tsx) e para
 * na crase escapada que fecha o trecho dentro do template literal.
 */
function caminhosCitados(fonte: string): string[] {
  const achados = fonte.match(/src\/[^\s`|)*\\]+/gu) ?? [];
  return [...new Set(achados.map((c) => c.replace(/[.,]$/, "").replace(/\/$/, "")))];
}

describe("AuditoriaEnterpriseViewer", () => {
  const fonte = readFileSync(ARQUIVO, "utf-8");
  const caminhos = caminhosCitados(fonte);

  it("cita ao menos 20 caminhos", () => {
    expect(caminhos.length).toBeGreaterThanOrEqual(20);
  });

  it.each(caminhos)("%s existe no repositorio", (caminho) => {
    expect(existsSync(resolve(RAIZ, caminho))).toBe(true);
  });
});
