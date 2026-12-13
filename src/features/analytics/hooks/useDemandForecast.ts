import { useCallback, useState } from "react";
import { toast } from "sonner";
import { aiInvoke } from "@/lib/ai-invoke";

export interface DemandData {
  sku: string;
  history: { date: Date; quantity: number }[];
}

export interface PrevisaoDemanda {
  produto_id: string;
  produto_nome: string;
  demanda_prevista: number;
  tendencia: "alta" | "estavel" | "baixa";
  confianca: number;
  recomendacao: string;
}

export interface PeriodoAnalise {
  inicio: string;
  fim: string;
}

export function useDemandForecast(data: DemandData[] = []) {
  const [loading, setLoading] = useState(false);
  const [previsoesIA, setPrevisoesIA] = useState<PrevisaoDemanda[]>([]);
  // Resumo narrativo e periodo que a IA devolve junto das previsoes: existiam no
  // card antigo (components/ia/PrevisaoDemandaIA) e nao podem sumir da tela.
  const [resumoIA, setResumoIA] = useState("");
  const [periodoIA, setPeriodoIA] = useState<PeriodoAnalise | null>(null);

  const movingAverage = useCallback(
    (sku: string, periods = 3) => {
      const item = data.find((d) => d.sku === sku);
      if (!item) return 0;
      if (item.history.length === 0) return 0;
      const recent = item.history.slice(-periods);
      // Divide pelo que existe na série, não pelo período pedido (F197): com 1 evento e
      // periods=3 a média antiga caía para um terço do consumo real.
      return recent.reduce((acc, h) => acc + h.quantity, 0) / recent.length;
    },
    [data]
  );
  const exponentialSmoothing = useCallback(
    (sku: string, alpha = 0.3) => {
      const item = data.find((d) => d.sku === sku);
      if (!item || item.history.length === 0) return 0;
      let forecast = item.history[0].quantity;
      item.history.forEach((h) => {
        forecast = alpha * h.quantity + (1 - alpha) * forecast;
      });
      return forecast;
    },
    [data]
  );
  const trend = useCallback(
    (sku: string) => {
      const item = data.find((d) => d.sku === sku);
      if (!item || item.history.length < 2) return "stable";
      // Amostra menor em séries curtas: com 2 eventos, `slice(0, 3)` e `slice(-3)` pegavam
      // o mesmo par e a tendência nunca saía de "stable".
      const amostra = Math.max(1, Math.min(3, Math.floor(item.history.length / 2)));
      const first = item.history.slice(0, amostra).reduce((a, h) => a + h.quantity, 0) / amostra;
      const last = item.history.slice(-amostra).reduce((a, h) => a + h.quantity, 0) / amostra;
      if (last > first * 1.1) return "increasing";
      if (last < first * 0.9) return "decreasing";
      return "stable";
    },
    [data]
  );

  const gerarPrevisaoIA = async (produtoId?: string) => {
    setLoading(true);
    try {
      const {
        data: response,
        error,
        circuitOpen,
      } = await aiInvoke<{
        success: boolean;
        previsoes: PrevisaoDemanda[];
        resumo?: string;
        periodo?: PeriodoAnalise;
        fallback?: boolean;
      }>("previsao-demanda", { produto_id: produtoId });

      if (error) {
        toast.error(
          circuitOpen
            ? "IA indisponível no momento. Aguarde alguns segundos e tente novamente."
            : "Não foi possível gerar a previsão com IA."
        );
        return;
      }

      if (response?.success) {
        setPrevisoesIA(response.previsoes ?? []);
        setResumoIA(response.resumo ?? "");
        setPeriodoIA(response.periodo ?? null);
        if (response.fallback) {
          toast.info("Previsão gerada por heurística (IA indisponível).");
        }
        return response;
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    movingAverage,
    exponentialSmoothing,
    trend,
    gerarPrevisaoIA,
    previsoesIA,
    resumoIA,
    periodoIA,
    loading,
  };
}
