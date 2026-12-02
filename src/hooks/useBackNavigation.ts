import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { haptics } from "@/utils/haptics";
import {
  ROTA_PAI_PADRAO,
  resolverDestinoVoltar,
  type DestinoVoltar,
} from "@/lib/navigation/parents";

export interface OpcoesBackNavigation {
  /** Destino quando nao ha historico nem pai calculavel. */
  fallbackPath?: string;
  /** `true` troca a entrada atual do historico em vez de empilhar (padrao). */
  replace?: boolean;
}

export interface BackNavigation {
  /** Executa o Voltar: historico do app se houver, senao o pai da rota. */
  voltar: () => void;
  /** Para onde o Voltar vai quando nao ha historico, com a chave do rotulo. */
  destino: DestinoVoltar;
  /** `true` quando ha entrada anterior DENTRO do app para voltar. */
  temHistorico: boolean;
}

/**
 * `true` quando o historico tem entrada anterior criada pelo proprio app.
 * O react-router grava `idx` em `window.history.state`; `idx === 0` (ou state
 * ausente, caso de aba aberta direto na URL) significa que `navigate(-1)`
 * sairia do app — dai o fallback para o pai da rota.
 */
export function temHistoricoNoApp(): boolean {
  if (typeof window === "undefined") return false;
  const estado = window.history.state as { idx?: number } | null;
  return typeof estado?.idx === "number" && estado.idx > 0;
}

/**
 * Unica regra de Voltar do app. Antes a mesma logica vivia copiada em
 * `BackButton`, `useAppLayoutState` e `ui/page-header`, cada copia com um
 * comportamento diferente (uma com `replace`, outra sem, a terceira sem checar
 * historico) — o mesmo botao fazia tres coisas dependendo da tela.
 */
export function useBackNavigation({
  fallbackPath = ROTA_PAI_PADRAO,
  replace = true,
}: OpcoesBackNavigation = {}): BackNavigation {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const destino = useMemo(
    () => resolverDestinoVoltar(pathname, fallbackPath),
    [pathname, fallbackPath]
  );
  // Lido no render (nao memoizado): o `idx` muda a cada navegacao e memoizar
  // por pathname devolveria valor velho ao voltar para a mesma rota.
  const temHistorico = temHistoricoNoApp();

  const voltar = useCallback(() => {
    haptics.back();
    if (temHistoricoNoApp()) {
      navigate(-1);
      return;
    }
    navigate(destino.caminho, { replace });
  }, [navigate, destino.caminho, replace]);

  return { voltar, destino, temHistorico };
}
