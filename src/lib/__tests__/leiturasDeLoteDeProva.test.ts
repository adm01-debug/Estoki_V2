/**
 * E314: toda leitura direta de `lotes` precisa excluir o lote de prova (`eh_teste`) ou estar aqui
 * como operacao sobre lote especifico / fila de trabalho. Leitura nova sem filtro quebra o teste.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/** arquivo -> quantas leituras sem filtro, e por que a prova pode aparecer nelas. */
const SEM_FILTRO: Record<string, number> = {
  // busca e leitura de codigo: o operador precisa achar o lote que digitou ou bipou
  "src/components/common/GlobalSearchDialog.tsx": 1,
  "src/hooks/useScanner.ts": 2,
  // listas e filas de trabalho (os totais delas sao filtrados na tela)
  "src/pages/Lotes.tsx": 1,
  "src/services/receivingService.ts": 1,
  "src/features/quality/hooks/useLotesParaTriagem.ts": 1,
  "src/pages/quality/QualityPage.tsx": 1,
  // operacao sobre lote/produto especifico
  "src/lib/importacao/ajustesPorPlanilha.ts": 1,
  "src/services/batchService.ts": 2,
  "supabase/functions/adjust-inventory/index.ts": 2,
  "supabase/functions/inventory-batch-adjust/index.ts": 1,
  // manutencao lote a lote (compara com o saldo por posicao; nao soma estoque)
  "src/pages/Automacoes.tsx": 1,
  "supabase/functions/inventory-sync/index.ts": 1,
  "supabase/functions/sync-inventory/index.ts": 1,
  "supabase/functions/process-queue/index.ts": 1,
};

function arquivos(pasta: string): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
    if (["__tests__", "tests", "vendor", "node_modules"].includes(e.name)) return [];
    const caminho = join(pasta, e.name);
    if (e.isDirectory()) return arquivos(caminho);
    return /\.tsx?$/.test(e.name) && !e.name.includes(".test.") ? [caminho] : [];
  });
}

describe("leituras de lotes e o lote de prova", () => {
  it("so ficam sem o filtro as leituras operacionais listadas", () => {
    const achadas: Record<string, number> = {};
    for (const caminho of [...arquivos("src"), ...arquivos("supabase/functions")]) {
      const codigo = readFileSync(caminho, "utf8").replace(/^\s*\/\/.*$/gm, "");
      for (const trecho of codigo.split(/\.from\(\s*"lotes"\s*\)/).slice(1)) {
        const comando = trecho.split(";")[0];
        if (/^\s*\.(insert|update|upsert|delete)\b/.test(comando)) continue;
        if (comando.includes("eh_teste")) continue;
        const nome = relative(".", caminho);
        achadas[nome] = (achadas[nome] ?? 0) + 1;
      }
    }
    expect(achadas).toEqual(SEM_FILTRO);
  });
});
