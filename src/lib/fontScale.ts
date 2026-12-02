/**
 * U-107 — Escala de tipografia do sistema.
 *
 * O tema ja era ajustavel (ThemeContext), a tipografia nao. Aqui a preferencia
 * vira o atributo `data-font-scale` no `<html>`, lido pelos blocos de
 * `src/index.css`. Guardada em localStorage, como o tema.
 */
export const ESCALAS_FONTE = ["md", "lg", "xl"] as const;

export type EscalaFonte = (typeof ESCALAS_FONTE)[number];

export const ESCALA_FONTE_PADRAO: EscalaFonte = "md";

const CHAVE_STORAGE = "app-font-scale";

function ehEscalaValida(valor: string | null): valor is EscalaFonte {
  return valor !== null && (ESCALAS_FONTE as readonly string[]).includes(valor);
}

export function lerEscalaFonte(): EscalaFonte {
  if (typeof window === "undefined") return ESCALA_FONTE_PADRAO;
  try {
    const salvo = window.localStorage.getItem(CHAVE_STORAGE);
    return ehEscalaValida(salvo) ? salvo : ESCALA_FONTE_PADRAO;
  } catch {
    // Modo privativo / storage bloqueado: cai no padrao sem quebrar o boot.
    return ESCALA_FONTE_PADRAO;
  }
}

export function aplicarEscalaFonte(escala: EscalaFonte): void {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  if (escala === ESCALA_FONTE_PADRAO) {
    html.removeAttribute("data-font-scale");
  } else {
    html.setAttribute("data-font-scale", escala);
  }
}

export function salvarEscalaFonte(escala: EscalaFonte): void {
  try {
    window.localStorage.setItem(CHAVE_STORAGE, escala);
  } catch {
    // Sem persistencia: a escala vale so nesta sessao.
  }
}

/** Chamado uma vez no boot (src/main.tsx), antes do primeiro paint do React. */
export function iniciarEscalaFonte(): void {
  aplicarEscalaFonte(lerEscalaFonte());
}
