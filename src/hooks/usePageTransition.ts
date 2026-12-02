import { useMemo } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTransitionContext } from "@/contexts/TransitionContext";
import { presets, reducedMotionPreset } from "@/lib/transitions/presets";
import { resolveRouteTransition } from "@/lib/transitions/registry";
import type { TransitionName, TransitionPreset } from "@/lib/transitions/types";

interface LocationStateWithTransition {
  transition?: TransitionName;
}

/** U-053: ao voltar, o slide tem de correr no sentido inverso do que levou até a tela. */
const INVERSO: Partial<Record<TransitionName, TransitionName>> = {
  "slide-left": "slide-right",
  "slide-right": "slide-left",
};

/**
 * Resolve o preset de transição para a rota atual.
 * Prioridade: override explícito > location.state.transition > route map > defaultPreset.
 * Em navegação POP (voltar) o sentido do slide é invertido.
 * Respeita prefers-reduced-motion e flag global `disabled`.
 */
export function usePageTransition(override?: TransitionName): TransitionPreset {
  const location = useLocation();
  const tipoNavegacao = useNavigationType();
  const reduced = useReducedMotion();
  const { defaultPreset, durationScale, disabled, routes } = useTransitionContext();

  return useMemo(() => {
    if (disabled) return presets.none;
    if (reduced) return reducedMotionPreset;

    const state = location.state as LocationStateWithTransition | null;
    const resolvido: TransitionName =
      override ??
      state?.transition ??
      resolveRouteTransition(location.pathname, routes, defaultPreset);
    const name = tipoNavegacao === "POP" ? (INVERSO[resolvido] ?? resolvido) : resolvido;

    const preset = presets[name] ?? presets[defaultPreset];

    if (durationScale === 1) return preset;
    const t = preset.transition as { duration?: number };
    if (typeof t.duration === "number") {
      return {
        ...preset,
        transition: { ...preset.transition, duration: t.duration * durationScale },
      };
    }
    return preset;
  }, [
    override,
    location.pathname,
    location.state,
    tipoNavegacao,
    routes,
    defaultPreset,
    durationScale,
    disabled,
    reduced,
  ]);
}
