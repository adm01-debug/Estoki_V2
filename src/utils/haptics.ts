/**
 * Haptic Feedback Utility
 * Provides tactile feedback for critical user actions.
 */

/**
 * U-048: `prefers-reduced-motion: reduce` tambem vale para vibracao — quem pediu
 * menos movimento nao quer o aparelho tremendo na mao. Saida antecipada aqui
 * evita repetir a checagem nas quatro funcoes.
 */
function vibracaoPermitida(): boolean {
  if (typeof window === "undefined" || !window.navigator?.vibrate) return false;
  if (typeof window.matchMedia !== "function") return true;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const haptics = {
  /**
   * Light tap for navigation or selection
   */
  light: () => {
    if (vibracaoPermitida()) {
      window.navigator.vibrate(5);
    }
  },

  /**
   * Medium impact for primary actions (save, confirm)
   */
  medium: () => {
    if (vibracaoPermitida()) {
      window.navigator.vibrate(15);
    }
  },

  /**
   * Double tap for success confirmation
   */
  success: () => {
    if (vibracaoPermitida()) {
      window.navigator.vibrate([10, 30, 10]);
    }
  },

  /**
   * Padrao proprio do Voltar: curto-pausa-curto, distinto do toque de avanco
   * (`light`), para o operador sentir a diferenca entre ir e voltar sem olhar.
   */
  back: () => {
    if (typeof window !== "undefined" && window.navigator.vibrate) {
      window.navigator.vibrate([5, 10, 5]);
    }
  },

  /**
   * Distinct pattern for errors or warnings
   */
  error: () => {
    if (vibracaoPermitida()) {
      window.navigator.vibrate([50, 100, 50]);
    }
  },
};
