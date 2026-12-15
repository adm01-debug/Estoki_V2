// Compressao client-side antes de enviar imagem para OCR/IA.
//
// Motivo (etapa 124): o input de camera aceita a foto crua do celular, que passa de 8 MB com
// facilidade (medido: foto de 12 MP em JPEG de celular fica entre 3 e 8 MB). A edge `scanner-ocr`
// monta a base64 inteira em memoria e manda o payload para o gateway pago, entao imagem grande
// custa dinheiro e memoria sem ganho de leitura: o OCR nao precisa de mais que ~1600 px de lado.
// Comprimir aqui evita 413/422 na borda e reduz o custo por leitura.

/** Teto aceito pela edge `scanner-ocr` (contrato em `supabase/functions/scanner-ocr/index.ts`). */
export const LIMITE_IMAGEM_BYTES = 4 * 1024 * 1024;

const MAX_LADO_PADRAO = 1600;
const QUALIDADE_PADRAO = 0.82;

/**
 * Redimensiona e reencoda a imagem para JPEG. Nunca lanca: em ambiente sem canvas
 * (testes/jsdom) ou com formato sem suporte, devolve o arquivo original.
 */
export async function comprimirImagem(
  arquivo: File,
  maxLado: number = MAX_LADO_PADRAO,
  qualidade: number = QUALIDADE_PADRAO
): Promise<File> {
  // GIF pode ser animado; TIFF/HEIC nao decodificam de forma confiavel em todos os browsers.
  if (!/^image\/(jpeg|jpg|png|webp|bmp)$/i.test(arquivo.type)) return arquivo;
  if (typeof document === "undefined" || typeof createImageBitmap !== "function") return arquivo;

  const bitmap = await createImageBitmap(arquivo).catch(() => null);
  if (!bitmap) return arquivo;

  try {
    const escala = Math.min(1, maxLado / Math.max(bitmap.width, bitmap.height));
    const largura = Math.max(1, Math.round(bitmap.width * escala));
    const altura = Math.max(1, Math.round(bitmap.height * escala));

    const canvas = document.createElement("canvas");
    canvas.width = largura;
    canvas.height = altura;
    const ctx = canvas.getContext("2d");
    if (!ctx) return arquivo;

    // Fundo branco: PNG com transparencia vira JPEG preto sem isto.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, largura, altura);
    ctx.drawImage(bitmap, 0, 0, largura, altura);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", qualidade)
    );
    if (!blob) return arquivo;

    // Se ja estava pequena e o reencode ficou maior, nao vale a pena degradar.
    if (escala === 1 && blob.size >= arquivo.size) return arquivo;

    const nome = arquivo.name.replace(/\.[^.]+$/, "") || "captura";
    return new File([blob], `${nome}.jpg`, { type: "image/jpeg" });
  } catch {
    return arquivo;
  } finally {
    bitmap.close?.();
  }
}
