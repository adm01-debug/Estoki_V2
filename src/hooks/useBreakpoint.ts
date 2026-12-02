import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * Breakpoints do Tailwind em um só lugar (U-077), para a navegação parar de
 * usar um critério diferente em cada arquivo.
 * Valores iguais aos do tema padrão usado pelas classes `sm:`/`md:`/`lg:`/`xl:`.
 */
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/** `true` quando a viewport é maior ou igual ao breakpoint (mesma semântica do prefixo Tailwind). */
export function useBreakpoint(breakpoint: Breakpoint): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS[breakpoint]}px)`);
}

/** Ponteiro grosso (dedo/caneta): não há hover, então tooltip não serve de rótulo. */
export function usePonteiroGrosso(): boolean {
  return useMediaQuery("(pointer: coarse)");
}
