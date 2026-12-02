import { useCallback, useState } from "react";
import {
  aplicarEscalaFonte,
  lerEscalaFonte,
  salvarEscalaFonte,
  type EscalaFonte,
} from "@/lib/fontScale";

/**
 * U-107: le e grava a escala de tipografia. Aplica na hora, como o tema —
 * nao espera o "Salvar" da pagina de configuracoes.
 */
export function useFontScale(): { escala: EscalaFonte; definirEscala: (v: EscalaFonte) => void } {
  const [escala, setEscala] = useState<EscalaFonte>(() => lerEscalaFonte());

  const definirEscala = useCallback((valor: EscalaFonte) => {
    setEscala(valor);
    aplicarEscalaFonte(valor);
    salvarEscalaFonte(valor);
  }, []);

  return { escala, definirEscala };
}
