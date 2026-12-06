/**
 * Impressao de conteudo da propria tela. Fonte unica (F362): havia cinco
 * copias de `window.open` + `document.write(innerHTML)` espalhadas por
 * `lib/print.ts`, `lib/export.ts`, `hooks/usePrint.ts`, `hooks/use-export.ts`
 * e `components/print/PrintButton.tsx`, cada uma com um CSS levemente
 * diferente — corrigir o layout de impressao exigia achar as cinco.
 *
 * O HTML copiado e DOM ja renderizado pelo React, nao texto cru do usuario;
 * por isso nao ha sanitizacao aqui (ver a armadilha do achado F362).
 */

const ESTILO_PADRAO = `
  body { font-family: system-ui, Arial, sans-serif; padding: 20px; color: #111; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
  th { background-color: #f5f5f5; }
  @media print { body { padding: 0; } }
`;

export interface OpcoesImpressao {
  titulo?: string;
  /** CSS extra somado ao estilo padrao. */
  estilo?: string;
}

function abrirJanela(html: string, aoFechar?: () => void): void {
  const janela = window.open("", "_blank");
  if (!janela) return;
  janela.document.write(html);
  janela.document.close();
  janela.print();
  if (aoFechar) aoFechar();
  else janela.close();
}

/** Imprime o conteudo de um elemento pelo id (ou pelo proprio elemento). */
export function imprimirElemento(
  alvo: string | HTMLElement | null,
  opcoes: OpcoesImpressao = {}
): boolean {
  const elemento = typeof alvo === "string" ? document.getElementById(alvo) : alvo;
  if (!elemento) return false;
  const titulo = opcoes.titulo ?? "Impressão";
  abrirJanela(
    `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${titulo}</title>` +
      `<style>${ESTILO_PADRAO}${opcoes.estilo ?? ""}</style></head>` +
      `<body>${elemento.innerHTML}</body></html>`
  );
  return true;
}

/** Imprime uma tabela montada a partir de linhas e colunas. */
export function imprimirTabela(
  linhas: Record<string, unknown>[],
  colunas: string[],
  titulo = "Impressão"
): void {
  const escapar = (v: unknown) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const cabecalho = colunas.map((c) => `<th>${escapar(c)}</th>`).join("");
  const corpo = linhas
    .map((l) => `<tr>${colunas.map((c) => `<td>${escapar(l[c])}</td>`).join("")}</tr>`)
    .join("");
  abrirJanela(
    `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${titulo}</title>` +
      `<style>${ESTILO_PADRAO}</style></head><body>` +
      `<table><thead><tr>${cabecalho}</tr></thead><tbody>${corpo}</tbody></table></body></html>`
  );
}

/** Imprime um HTML completo fornecido pelo chamador (ex.: etiqueta). */
export function imprimirHTML(html: string): void {
  abrirJanela(html);
}
