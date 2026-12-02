/**
 * Haptic Feedback Utility
 * Provides tactile feedback for critical user actions.
 */
export const haptics = {
  /**
   * Light tap for navigation or selection
   */
  light: () => {
    if (typeof window !== "undefined" && window.navigator.vibrate) {
      window.navigator.vibrate(5);
    }
  },

  /**
   * Medium impact for primary actions (save, confirm)
   */
  medium: () => {
    if (typeof window !== "undefined" && window.navigator.vibrate) {
      window.navigator.vibrate(15);
    }
  },

  /**
   * Double tap for success confirmation
   */
  success: () => {
    if (typeof window !== "undefined" && window.navigator.vibrate) {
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
    if (typeof window !== "undefined" && window.navigator.vibrate) {
      window.navigator.vibrate([50, 100, 50]);
    }
  },
};
