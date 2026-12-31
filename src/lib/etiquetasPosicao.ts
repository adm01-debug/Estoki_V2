/**
 * Etiquetas de endereco (bin) para as posicoes de estoque.
 *
 * A tela de Posicoes tinha um botao "Etiquetas" que so mostrava um toast. Aqui
 * o PDF e gerado de verdade, uma etiqueta por posicao, com o codigo tambem em
 * CODE128 para o leitor conferir o endereco no putaway.
 *
 * Alem do CODE128, a etiqueta leva um QR com o codigo da posicao para o coletor
 * ler na prateleira (mesmo valor conferido pelo PutawayPage).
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

const qrDataUrl = async (codigo: string): Promise<string | null> => {
  try {
    const QR = (await import("qrcode")).default;
    return await QR.toDataURL(codigo, { width: 300, margin: 1 });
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
    doc.setFontSize(24);
    doc.text(posicao.codigo, 4, 22);

    const barcode = await codigoBarrasDataUrl(posicao.codigo);
    if (barcode) {
      doc.addImage(barcode, "PNG", 4, 28, 62, 12);
    }

    const qr = await qrDataUrl(posicao.codigo);
    if (qr) {
      doc.addImage(qr, "PNG", LARGURA_MM - 27, 12, 24, 24);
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
