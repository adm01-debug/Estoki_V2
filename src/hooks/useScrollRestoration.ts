import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * U-031: restauracao de scroll por entrada de historico.
 *
 * - `PUSH`/`REPLACE` (tela nova): comeca no topo.
 * - `POP` (Voltar/Avancar): volta exatamente onde o operador estava.
 *
 * O navegador tambem tenta restaurar sozinho (`history.scrollRestoration`
 * = "auto") e briga com isso em SPA, porque restaura antes do React montar a
 * lista — por isso o modo vira "manual" enquanto o hook esta vivo.
 */
export function useScrollRestoration() {
  const { key } = useLocation();
  const tipoNavegacao = useNavigationType();
  const posicoes = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (typeof window === "undefined" || !("scrollRestoration" in window.history)) return;
    const anterior = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = anterior;
    };
  }, []);

  // Guarda a posicao da entrada atual; a limpeza roda antes de trocar de entrada.
  useEffect(() => {
    const guardar = () => posicoes.current.set(key, window.scrollY);
    window.addEventListener("scroll", guardar, { passive: true });
    return () => {
      guardar();
      window.removeEventListener("scroll", guardar);
    };
  }, [key]);

  useEffect(() => {
    const destino = tipoNavegacao === "POP" ? (posicoes.current.get(key) ?? 0) : 0;
    window.scrollTo({ top: destino, left: 0, behavior: "auto" });
  }, [key, tipoNavegacao]);
}
