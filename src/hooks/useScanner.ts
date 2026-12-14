import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { invokeFn } from "@/lib/edge/invoke";
import { comprimirImagem, LIMITE_IMAGEM_BYTES } from "@/lib/comprimirImagem";

export interface ScanResult {
  id: string;
  pedido: string;
  produto: string;
  lote?: string;
  volume?: number;
  totalVolumes?: number;
  quantidade: number;
  localizacao?: string;
  status: string;
  dataRecebimento?: string;
  dataTriagem?: string;
  dataArmazenamento?: string;
  tipo: "recebimento" | "triagem" | "lote" | "posicao" | "desconhecido";
}

export interface OCRResult {
  text: string;
  confidence: number;
  extractedData?: {
    pedido?: string;
    lote?: string;
    quantidade?: number;
    produto?: string;
  };
}

/** Resposta crua da edge `scanner-ocr` (spread do JSON pedido em `_shared/prompts.ts`). */
interface ScannerOCRResponse {
  success?: boolean;
  textos_extraidos?: string[];
  confianca?: number;
  dados_estruturados?: {
    numero_documento?: string;
    codigos?: string[];
    itens?: Array<{ descricao?: string; quantidade?: number }>;
  };
}

export interface ScanHistoryItem {
  qrData: string;
  result: ScanResult | null;
  timestamp: Date;
  source?: "qr" | "ocr";
}

export interface UseScannerReturn {
  // Estado
  isScanning: boolean;
  isLoading: boolean;
  lastResult: ScanResult | null;
  scanHistory: ScanHistoryItem[];
  error: string | null;
  ocrResult: OCRResult | null;

  // Ações
  processQRCode: (qrData: string) => Promise<ScanResult | null>;
  processImageOCR: (imageBase64: string) => Promise<OCRResult | null>;
  clearLastResult: () => void;
  clearHistory: () => void;
  setScanning: (value: boolean) => void;
}

async function buscarPorLote(parsed: any): Promise<ScanResult | null> {
  const { data: lote } = await supabase
    .from("lotes")
    .select(
      `
      *,
      produtos (nome, sku),
      estoque_posicao (
        posicao_id,
        quantidade,
        posicoes_estoque (codigo)
      )
    `
    )
    .eq("id", (parsed.lote_id || parsed.loteId) as string)
    .maybeSingle();

  if (!lote) return null;

  const posicoes = lote.estoque_posicao || [];
  const localizacao =
    posicoes.length > 0
      ? posicoes
          .map((p: any) => p.posicoes_estoque?.codigo)
          .filter(Boolean)
          .join(", ")
      : undefined;

  return {
    id: lote.id,
    pedido: lote.pedido_compra || "N/A",
    produto: lote.produtos?.nome || "Produto desconhecido",
    lote: lote.numero_lote,
    quantidade: lote.quantidade_atual || 0,
    localizacao,
    status: lote.status || "pendente",
    dataRecebimento: lote.data_recebimento,
    dataTriagem: lote.data_conferencia ?? undefined,
    tipo: "lote",
  };
}

async function buscarPorPosicao(parsed: any): Promise<ScanResult | null> {
  const codigoPosicao = (parsed.posicao || parsed.codigo_posicao) as string;
  const { data: posicao } = await supabase
    .from("posicoes_estoque")
    .select(
      `
      *,
      estoque_posicao (
        quantidade,
        lotes (
          pedido_compra,
          numero_lote,
          produtos (nome)
        )
      )
    `
    )
    .eq("codigo", codigoPosicao)
    .maybeSingle();

  if (!posicao) return null;

  const estoque = posicao.estoque_posicao || [];
  const qtdTotal = estoque.reduce((acc: number, e: any) => acc + (e.quantidade || 0), 0);
  const produtos = estoque.map((e: any) => e.lotes?.produtos?.nome).filter(Boolean);

  return {
    id: posicao.id,
    pedido: "Posição",
    produto: produtos.length > 0 ? produtos.join(", ") : "Vazia",
    localizacao: posicao.codigo,
    quantidade: qtdTotal,
    status: posicao.status || "livre",
    tipo: "posicao",
  };
}

async function buscarPorPedido(parsed: any): Promise<ScanResult | null> {
  const { data: recebimentos } = await supabase
    .from("lotes")
    .select(
      `
      *,
      produtos (nome, sku)
    `
    )
    .eq("pedido_compra", parsed.pedido as string)
    .limit(5);

  if (!recebimentos || recebimentos.length === 0) return null;

  const primeiro = recebimentos[0];
  return {
    id: primeiro.id,
    pedido: primeiro.pedido_compra || "N/A",
    produto: primeiro.produtos?.nome || "Produto desconhecido",
    lote: primeiro.numero_lote,
    volume: 1,
    totalVolumes: recebimentos.length,
    quantidade: recebimentos.reduce((acc, r) => acc + (r.quantidade_atual || 0), 0),
    status: primeiro.status || "pendente",
    dataRecebimento: primeiro.data_recebimento,
    tipo: "recebimento",
  };
}

export function useScanner(): UseScannerReturn {
  const [isScanning, setIsScanning] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);

  // Processar imagem com OCR via Edge Function
  const processImageOCR = useCallback(async (imageBase64: string): Promise<OCRResult | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // A edge le `req.formData()`: mandar JSON nunca funcionou (o handler caia no ramo de erro de
      // multipart). Tambem nao passa pelo `aiInvoke` porque ele so envia JSON + circuit breaker --
      // mesma forma de chamada do componente ScannerOCR, que e o caminho vivo hoje.
      const payload = imageBase64.replace(/^data:[^;]+;base64,/, "");
      const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0));
      // Etapa 124: mesma compressao do ScannerOCR — captura de camera chega grande e a edge
      // rejeita acima do teto; comprimir aqui mantem a leitura funcionando com foto de celular.
      const file = await comprimirImagem(new File([bytes], "captura.jpg", { type: "image/jpeg" }));
      if (file.size > LIMITE_IMAGEM_BYTES) {
        throw new Error(
          `Imagem de ${(file.size / 1024 / 1024).toFixed(1)} MB excede o limite de ${
            LIMITE_IMAGEM_BYTES / 1024 / 1024
          } MB`
        );
      }
      const formData = new FormData();
      formData.append("image", file);

      const data = await invokeFn<FormData, ScannerOCRResponse>("scanner-ocr", formData);

      if (!data) {
        throw new Error("Nenhum resultado do OCR");
      }

      // Contrato real da edge (_shared/prompts.ts SCANNER_OCR_PROMPT): o que o hook chamava de
      // `text`/`confidence`/`extractedData` chega como `textos_extraidos`/`confianca`/`dados_estruturados`.
      const estruturado = data.dados_estruturados ?? {};
      const itens = estruturado.itens ?? [];
      const result: OCRResult = {
        text: (data.textos_extraidos ?? []).join("\n"),
        confidence: data.confianca ?? 0,
        extractedData: {
          pedido: estruturado.numero_documento,
          lote: estruturado.codigos?.[0],
          quantidade: itens.reduce((soma, item) => soma + (item.quantidade ?? 0), 0) || undefined,
          produto: itens[0]?.descricao,
        },
      };

      setOcrResult(result);

      // Se encontrou dados estruturados, tentar processar como QR
      if (result.extractedData?.pedido || result.extractedData?.lote) {
        const qrData = JSON.stringify(result.extractedData);
        const scanResult = await processQRCode(qrData);

        if (scanResult) {
          setScanHistory((prev) => [
            { qrData, result: scanResult, timestamp: new Date(), source: "ocr" },
            ...prev.slice(0, 9),
          ]);
        }
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao processar OCR";
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
    // processQRCode é declarado adiante neste hook (TDZ)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const processQRCode = useCallback(async (qrData: string): Promise<ScanResult | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Tentar parsear como JSON (QR codes gerados pelo sistema)
      let parsed: Record<string, unknown> | null = null;
      try {
        parsed = JSON.parse(qrData);
      } catch {
        // Se não for JSON, tentar extrair pedido da string
        const pedidoMatch = qrData.match(/([0-9]+-[0-9]+)/);
        if (pedidoMatch) {
          parsed = { pedido: pedidoMatch[1] };
        }
      }

      if (!parsed) {
        setError("QR Code não reconhecido");
        return null;
      }

      let result: ScanResult | null = null;

      if (parsed.lote_id || parsed.loteId) {
        result = await buscarPorLote(parsed);
      }

      if (!result && (parsed.posicao || parsed.codigo_posicao)) {
        result = await buscarPorPosicao(parsed);
      }

      if (!result && parsed.pedido) {
        result = await buscarPorPedido(parsed);
      }

      if (!result) {
        result = {
          id: "unknown",
          pedido: qrData,
          produto: "Não encontrado no sistema",
          quantidade: 0,
          status: "desconhecido",
          tipo: "desconhecido",
        };
      }

      setLastResult(result);
      setScanHistory((prev) => [
        { qrData, result, timestamp: new Date(), source: "qr" },
        ...prev.slice(0, 9), // Manter últimos 10
      ]);

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao processar QR Code";
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearLastResult = useCallback(() => {
    setLastResult(null);
    setOcrResult(null);
    setError(null);
  }, []);

  const clearHistory = useCallback(() => {
    setScanHistory([]);
  }, []);

  const setScanning = useCallback((value: boolean) => {
    setIsScanning(value);
    if (value) {
      setLastResult(null);
      setOcrResult(null);
      setError(null);
    }
  }, []);

  return {
    isScanning,
    isLoading,
    lastResult,
    scanHistory,
    error,
    ocrResult,
    processQRCode,
    processImageOCR,
    clearLastResult,
    clearHistory,
    setScanning,
  };
}
