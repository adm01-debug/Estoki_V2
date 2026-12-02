import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Fonte única do "voltar" do app (U-020).
 *
 * Antes cada ponto de voltar decidia sozinho: dois chamavam `navigate(-1)` sem
 * checar se existe entrada anterior no histórico, o que em aba nova (entrada
 * direta na URL) deixava o usuário preso. Aqui a decisão é uma só.
 */

/** Existe entrada anterior nesta sessão de histórico? */
export function temHistoricoAnterior(): boolean {
  if (typeof window === "undefined") return false;
  const estado = window.history.state as { idx?: number } | null;
  return typeof estado?.idx === "number" && estado.idx > 0;
}

/** Rota pai de um pathname; cai no `fallback` quando já está no primeiro nível. */
export function rotaPai(pathname: string, fallback = "/dashboard"): string {
  const segmentos = pathname.split("/").filter(Boolean);
  return segmentos.length > 1 ? "/" + segmentos.slice(0, -1).join("/") : fallback;
}

export function useBackNavigation(fallback = "/dashboard"): () => void {
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (temHistoricoAnterior()) {
      navigate(-1);
      return;
    }
    navigate(rotaPai(location.pathname, fallback));
  }, [navigate, location.pathname, fallback]);
}
