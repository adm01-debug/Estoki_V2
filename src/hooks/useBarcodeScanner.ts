import { useState, useEffect, useRef, useCallback } from "react";

/** Tempo maximo entre duas teclas para ainda serem do mesmo codigo (leitor envia tudo de uma vez). */
export const JANELA_LEITOR_MS = 50;

/**
 * Le codigo de barras de leitor USB (que digita como teclado e termina com Enter).
 * Ignora o que o operador digita em campos de texto para nao capturar busca por nome.
 */
export function useBarcodeScanner(onScan: (code: string) => void, habilitado = true) {
  const [buffer, setBuffer] = useState("");
  const bufferRef = useRef("");
  const lastKeyTimeRef = useRef(0);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  useEffect(() => {
    if (!habilitado) return;
    const limparBuffer = () => {
      bufferRef.current = "";
      setBuffer("");
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (
        alvo &&
        (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      const agora = Date.now();
      if (agora - lastKeyTimeRef.current > JANELA_LEITOR_MS) limparBuffer();
      lastKeyTimeRef.current = agora;

      if (e.key === "Enter") {
        e.preventDefault();
        const codigo = bufferRef.current;
        limparBuffer();
        if (codigo.length > 3) onScanRef.current(codigo);
        return;
      }
      if (e.key.length === 1) {
        bufferRef.current += e.key;
        setBuffer(bufferRef.current);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [habilitado]);

  const reset = useCallback(() => {
    bufferRef.current = "";
    setBuffer("");
  }, []);

  return { buffer, reset };
}

export default useBarcodeScanner;
