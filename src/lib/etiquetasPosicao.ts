/**
 * Etiquetas de endereco (bin) para as posicoes de estoque.
 *
 * A tela de Posicoes tinha um botao "Etiquetas" que so mostrava um toast. Aqui
 * o PDF e gerado de verdade, uma etiqueta por posicao, com o codigo tambem em
 * CODE128 para o leitor conferir o endereco no putaway.
 *
 * Desde a tarefa 225 a etiqueta tambem leva o QR do endereco: o coletor do
 * Scanner interpreta o conteudo como JSON { posicao } e abre a posicao.
 * Sem o QR, o operador precisava digitar o codigo do endereco a mao.
 */

export type PosicaoParaEtiqueta = {
  codigo: string;
  tipo: string;
  zona?: string | null;
  secao?: string | null;
  nivel?: string | null;
  capacidade_kg?: number | null;
};

const LARGURA_MM = 100;
const ALTURA_MM = 50;

/** Formato que `useScanner.processQRCode` reconhece como posicao (JSON com `posicao`). */
export const payloadQrPosicao = (codigo: string): string => JSON.stringify({ posicao: codigo });

const codigoBarrasDataUrl = async (codigo: string): Promise<string | null> => {
  const JsBarcode = (await import("jsbarcode")).default;
  const canvas = document.createElement("canvas");
  try {
    JsBarcode(canvas, codigo, {
      format: "CODE128",
      width: 2,
      height: 48,
      displayValue: false,
      margin: 0,
    });
  } catch {
    return null;
  }
  return canvas.toDataURL("image/png");
};

const qrPosicaoDataUrl = async (codigo: string): Promise<string | null> => {
  try {
    const QRCode = (await import("qrcode")).default;
    return await QRCode.toDataURL(payloadQrPosicao(codigo), {
      errorCorrectionLevel: "M",
      margin: 0,
      width: 256,
    });
  } catch {
    return null;
  }
};

export const gerarEtiquetasPosicao = async (posicoes: PosicaoParaEtiqueta[]): Promise<number> => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [LARGURA_MM, ALTURA_MM],
  });

  for (let i = 0; i < posicoes.length; i++) {
    const posicao = posicoes[i];
    if (i > 0) doc.addPage([LARGURA_MM, ALTURA_MM], "landscape");

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, LARGURA_MM, ALTURA_MM, "F");

    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, LARGURA_MM, 9, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("ESTOKI - POSICAO", 4, 6);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(28);
    doc.text(posicao.codigo, (LARGURA_MM - 24) / 2, 24, { align: "center" });

    const qr = await qrPosicaoDataUrl(posicao.codigo);
    if (qr) {
      doc.addImage(qr, "PNG", LARGURA_MM - 24, 11, 20, 20);
    }

    const barcode = await codigoBarrasDataUrl(posicao.codigo);
    if (barcode) {
      doc.addImage(barcode, "PNG", 14, 28, 60, 12);
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    const detalhes = [
      `Tipo: ${posicao.tipo}`,
      posicao.zona ? `Zona: ${posicao.zona}` : null,
      posicao.secao ? `Secao: ${posicao.secao}` : null,
      posicao.nivel ? `Nivel: ${posicao.nivel}` : null,
      posicao.capacidade_kg ? `Capacidade: ${posicao.capacidade_kg} kg` : null,
    ]
      .filter(Boolean)
      .join("  |  ");
    doc.text(detalhes, LARGURA_MM / 2, 45, { align: "center" });
  }

  doc.save(`etiquetas_posicoes_${new Date().toISOString().split("T")[0]}.pdf`);
  return posicoes.length;
};
