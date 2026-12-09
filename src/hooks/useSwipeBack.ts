import { useEffect, useRef } from "react";
import { useBackNavigation } from "@/hooks/useBackNavigation";

/**
 * Enables swipe-from-left-edge gesture to navigate back on mobile.
 * Only activates on touch devices, with swipe starting from the left 30px edge.
 *
 * O retorno em si é decidido por `useBackNavigation` (U-020), que checa se há
 * entrada anterior no histórico antes de chamar `navigate(-1)`.
 *
 * U-013: `guard`, quando informado, é consultado a cada toque (não memoizado,
 * pois o estado que ele observa muda entre renders) — retornando `true`, o
 * gesto fica desabilitado naquela renderização. Uso esperado (cluster
 * applayout): bloquear o swipe-back quando o foco está num campo de formulário.
 */
export function useSwipeBack(enabled = true, guard?: () => boolean) {
  const { voltar } = useBackNavigation();
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (guard?.()) {
        touchStartX.current = -1;
        return;
      }

      const touch = e.touches[0];
      // U-083: listas com swipe próprio marcam data-no-swipe-back e ficam de fora.
      const alvo = e.target as Element | null;
      if (alvo?.closest?.("[data-no-swipe-back]")) {
        touchStartX.current = -1;
        return;
      }
      // Only track swipes starting from the left edge (30px)
      if (touch.clientX <= 30) {
        touchStartX.current = touch.clientX;
        touchStartY.current = touch.clientY;
      } else {
        touchStartX.current = -1;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartX.current < 0) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX.current;
      const deltaY = Math.abs(touch.clientY - touchStartY.current);

      // Require horizontal swipe > 80px, with vertical movement < 50px
      if (deltaX > 80 && deltaY < 50) {
        voltar();
      }

      touchStartX.current = -1;
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [enabled, voltar, guard]);
}
