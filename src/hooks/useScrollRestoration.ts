import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const PREFIXO = "scroll_pos:";

function ler(chave: string): number | null {
  try {
    const valor = sessionStorage.getItem(PREFIXO + chave);
    return valor === null ? null : Number(valor);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: number): void {
  try {
    sessionStorage.setItem(PREFIXO + chave, String(valor));
  } catch {
    // Modo privado / storage cheio: restaurar scroll é conforto, não requisito.
  }
}

/**
 * Guarda a posição de scroll por entrada de histórico (`location.key`) e a
 * devolve quando o usuário volta (navegação POP). Em navegação nova vai ao topo,
 * que até aqui ninguém fazia (U-030).
 */
export function useScrollRestoration(habilitado = true): void {
  const location = useLocation();
  const tipoNavegacao = useNavigationType();

  useEffect(() => {
    if (!habilitado) return;
    const chave = location.key;
    const salvar = () => gravar(chave, window.scrollY);
    window.addEventListener("pagehide", salvar);
    return () => {
      salvar();
      window.removeEventListener("pagehide", salvar);
    };
  }, [location.key, habilitado]);

  useEffect(() => {
    if (!habilitado) return;
    const salvo = tipoNavegacao === "POP" ? ler(location.key) : null;
    window.scrollTo({ top: salvo ?? 0, behavior: "auto" });
  }, [location.key, tipoNavegacao, habilitado]);
}
