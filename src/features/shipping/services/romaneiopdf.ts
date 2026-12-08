import type { Romaneio } from "../types";
import { generateEntregaPDF, generateEtiquetasPDF } from "@/components/etiquetas/pdfGenerators";
import {
  tamanhos,
  type EntregaItem,
  type EtiquetaData,
  type TamanhoEtiqueta,
} from "@/components/etiquetas/types";

/**
 * Converte os itens de entrega do romaneio para o formato das etiquetas.
 * `comCodigo` replica o padrao de nome do campo "produto" (ex.: "Romaneio ROM-1 · 3 volumes").
 */
export function montarEntregasDoRomaneio(romaneio: Romaneio, comCodigo = false): EntregaItem[] {
  return romaneio.itens.map((item) => ({
    id: item.id,
    cliente: item.cliente,
    endereco_entrega: item.endereco_entrega,
    quantidade: item.quantidade,
    peso_kg: item.peso_kg ?? null,
    ordem_entrega: item.ordem_entrega ?? null,
    nf_saida: item.nf_saida ?? null,
    pedido_referencia: null,
    romaneio_id: romaneio.id,
    romaneio_codigo: romaneio.codigo,
    produto_nome: comCodigo
      ? `Romaneio ${romaneio.codigo} · ${romaneio.itens.length} volumes`
      : undefined,
  }));
}

async function novoDocumento(tamanho: TamanhoEtiqueta) {
  const { jsPDF } = await import("jspdf");
  const { width, height } = tamanhos[tamanho];
  return new jsPDF({ unit: "mm", format: [width, height], orientation: "portrait" });
}

/**
 * Gera o PDF das etiquetas de entrega (uma por parada) e devolve o nome do arquivo.
 * Retorna null quando o romaneio nao tem itens para etiquetar.
 */
export async function imprimirEtiquetasRomaneio(
  romaneio: Romaneio,
  tamanho: TamanhoEtiqueta = "10x15"
): Promise<string | null> {
  const entregas = montarEntregasDoRomaneio(romaneio, true);
  if (entregas.length === 0) return null;

  const doc = await novoDocumento(tamanho);
  await generateEntregaPDF(doc, entregas, tamanho);
  const arquivo = `romaneio-${romaneio.codigo}-etiquetas.pdf`;
  doc.save(arquivo);
  return arquivo;
}

/**
 * Gera o PDF do romaneio como documento de conferencia (cabecalho do romaneio e volume
 * unico por linha), reaproveitando o gerador de etiquetas de volume que ja existe.
 */
export async function imprimirRomaneio(
  romaneio: Romaneio,
  tamanho: TamanhoEtiqueta = "10x15"
): Promise<string | null> {
  if (romaneio.itens.length === 0) return null;

  const data: EtiquetaData = {
    pedido: romaneio.codigo,
    produto: `${romaneio.total_volumes || romaneio.itens.length} volumes`,
    lote: romaneio.rota ?? "—",
    fornecedor: romaneio.motorista ?? "—",
    totalVolumes: romaneio.itens.length,
    qtdPorVolume: 1,
    dataRecebimento: new Date(romaneio.data_criacao),
  };

  const arquivo = await generateEtiquetasPDF(
    data,
    romaneio.itens.length,
    tamanho,
    [],
    `romaneio-${romaneio.codigo}.pdf`
  );
  return arquivo;
}
