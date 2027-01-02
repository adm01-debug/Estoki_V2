/**
 * E314: toda leitura de movimentacoes e contagens precisa ignorar o lote de prova ou estar aqui
 * como fila de trabalho / consulta de um registro especifico. Leitura nova sem filtro quebra o teste.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { semLoteDeProva } from "../contagemDoLote";

const TABELAS =
  "rastreamento_historico|stock_movements|volume_movimentos|inventario_contagens|ajustes_estoque";
/** O que marca a leitura como filtrada: a coluna, o anti-join ou a origem do ajuste de prova. */
const FILTRA = /eh_teste|prova:lotes|from_location/;

/** arquivo -> quantas leituras sem filtro, e por que a prova pode aparecer nelas. */
const SEM_FILTRO: Record<string, number> = {
  // filas de trabalho: contar, reconciliar e aprovar ajuste
  "src/hooks/useInventarioCiclico/index.ts": 2,
  "src/hooks/useAdjustments.ts": 1,
  "supabase/functions/inventory-reconcile/index.ts": 1,
  // consulta de um registro especifico (posicao, volume, lote ou operacao ja identificada)
  "src/components/ocupacao/SituacaoEndereco.tsx": 1,
  "src/features/wms/services/volumesService.ts": 1,
  "src/lib/importacao/ajustesPorPlanilha.ts": 1,
  "src/services/movimentacaoService.ts": 1,
};

function arquivos(pasta: string): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
    if (["__tests__", "tests", "vendor", "node_modules"].includes(e.name)) return [];
    const caminho = join(pasta, e.name);
    if (e.isDirectory()) return arquivos(caminho);
    return /\.tsx?$/.test(e.name) && !e.name.includes(".test.") ? [caminho] : [];
  });
}

describe("movimentacoes e contagens de lote de prova", () => {
  it("semLoteDeProva tira so a prova; linha sem lote fica", () => {
    const linhas = [{ lote: { eh_teste: true } }, { lote: { eh_teste: false } }, { lote: null }];
    expect(semLoteDeProva(linhas)).toEqual(linhas.slice(1));
  });

  it("so ficam sem o filtro as filas de trabalho e consultas por registro listadas", () => {
    const achadas: Record<string, number> = {};
    for (const caminho of [...arquivos("src"), ...arquivos("supabase/functions")]) {
      const codigo = readFileSync(caminho, "utf8").replace(/^\s*\/\/.*$/gm, "");
      const leitura = new RegExp(`\\.from\\(\\s*"(?:${TABELAS})"\\s*\\)`);
      for (const trecho of codigo.split(leitura).slice(1)) {
        const comando = trecho.split(";")[0];
        if (/^\s*\.(insert|update|upsert|delete)\b/.test(comando)) continue;
        if (FILTRA.test(comando)) continue;
        const nome = relative(".", caminho);
        achadas[nome] = (achadas[nome] ?? 0) + 1;
      }
    }
    expect(achadas).toEqual(SEM_FILTRO);
  });
});
