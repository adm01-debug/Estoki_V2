import { useCallback, useRef } from "react";
import { imprimirElemento } from "@/lib/print";

export function usePrint() {
  const printRef = useRef<HTMLElement | null>(null);

  type OpcoesImpressao = Parameters<typeof imprimirElemento>[1];

  const print = useCallback((elementId?: string, opcoes?: OpcoesImpressao) => {
    imprimirElemento(elementId ?? printRef.current, opcoes);
  }, []);

  return { printRef, print };
}

export default usePrint;
