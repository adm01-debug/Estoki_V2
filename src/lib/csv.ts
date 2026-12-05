/**
 * Leitor de CSV para a importacao em massa (F128).
 *
 * Antes, `BulkImportDialog.tsx:51` fazia `line.split(",")`. Isso quebra em qualquer arquivo
 * real: nome com virgula ("Camiseta, azul"), campo entre aspas com quebra de linha, CRLF do
 * Excel, BOM no inicio do arquivo e ponto-e-virgula no Excel em portugues. O resultado era
 * produto cadastrado com coluna trocada ou linha perdida -- e ninguem percebia, porque a
 * importacao "concluia".
 *
 * Aqui o parser segue o RFC 4180 e devolve linhas de campos; quem chama decide o que fazer
 * com cada coluna.
 */

/** Delimitador: `;` quando o cabecalho nao tem nenhuma virgula (padrao do Excel pt-BR). */
function detectarDelimitador(cabecalho: string): string {
  const virgulas = (cabecalho.match(/,/g) ?? []).length;
  const pontosVirgula = (cabecalho.match(/;/g) ?? []).length;
  return pontosVirgula > virgulas ? ";" : ",";
}

/**
 * Quebra o CSV em linhas de campos.
 *
 * - aspas duplas delimitam campo; `""` dentro de campo e uma aspa literal;
 * - quebra de linha dentro de campo entre aspas e preservada;
 * - CRLF, LF e CR viram separador de registro;
 * - BOM no inicio e descartado e espacos em volta do campo sem aspas sao aparados.
 */
export function parseCsv(texto: string): string[][] {
  const limpo = texto.replace(/^\uFEFF/, "");
  const delimitador = detectarDelimitador(
    limpo.slice(0, limpo.search(/\r?\n/) + 1 || limpo.length)
  );

  const linhas: string[][] = [];
  let campos: string[] = [];
  let campo = "";
  let entreAspas = false;
  let campoComAspas = false;

  for (let i = 0; i < limpo.length; i++) {
    const c = limpo[i];

    if (entreAspas) {
      if (c === '"') {
        if (limpo[i + 1] === '"') {
          campo += '"';
          i++;
        } else {
          entreAspas = false;
        }
      } else {
        campo += c;
      }
      continue;
    }

    if (c === '"' && campo.trim() === "") {
      // Aspas so abrem campo no inicio dele; "abc"def vira abc"def como no Excel.
      campo = "";
      entreAspas = true;
      campoComAspas = true;
      continue;
    }

    if (c === delimitador) {
      campos.push(campoComAspas ? campo : campo.trim());
      campo = "";
      campoComAspas = false;
      continue;
    }

    if (c === "\r" || c === "\n") {
      // CRLF conta como um separador so.
      if (c === "\r" && limpo[i + 1] === "\n") i++;
      campos.push(campoComAspas ? campo : campo.trim());
      linhas.push(campos);
      campos = [];
      campo = "";
      campoComAspas = false;
      continue;
    }

    campo += c;
  }

  // Ultimo campo/linha quando o arquivo nao termina com quebra de linha.
  if (campo !== "" || campos.length > 0 || campoComAspas) {
    campos.push(campoComAspas ? campo : campo.trim());
    linhas.push(campos);
  }

  return linhas;
}

/** Linha do CSV de estoque ja convertida, no formato que o insert em massa espera. */
export type ProdutoImportado = Record<string, unknown> & { nome: string; sku: string };

/**
 * Cabecalho + objetos por linha, prontos para o insert.
 *
 * Linha 100% vazia e descartada (Excel costuma terminar com varias). Cabecalho duplicado ou
 * vazio e ERRO: importar duas colunas com o mesmo nome sobrescreve uma com a outra calado.
 */
export function csvParaObjetos<T extends Record<string, unknown>>(
  texto: string,
  converter: (campo: string, valor: string) => unknown = (_c, v) => v
): T[] {
  const todas = parseCsv(texto);
  // Indice original preservado para que `__linha` aponte para a linha real da planilha.
  const linhas = todas
    .map((campos, indice) => ({ campos, numero: indice + 1 }))
    .filter(({ campos }) => campos.some((c) => c !== ""));
  if (linhas.length === 0) return [];

  const cabecalho = linhas[0].campos.map((h) => h.trim().toLowerCase());
  const vistos = new Set<string>();
  for (const coluna of cabecalho) {
    if (coluna === "") throw new Error("Cabecalho do CSV tem coluna sem nome.");
    if (vistos.has(coluna)) throw new Error(`Cabecalho do CSV repete a coluna "${coluna}".`);
    vistos.add(coluna);
  }

  return linhas.slice(1).map(({ campos: valores, numero }) => {
    const objeto: Record<string, unknown> = {};
    cabecalho.forEach((coluna, i) => {
      objeto[coluna] = converter(coluna, valores[i] ?? "");
    });
    // O numero da linha no arquivo (1 = cabecalho) ajuda quem for corrigir a planilha.
    Object.defineProperty(objeto, "__linha", { value: numero, enumerable: false });
    return objeto as T;
  });
}
