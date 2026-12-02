import { useContext, useEffect, useRef } from "react";
import { UNSAFE_DataRouterContext, useBlocker } from "react-router-dom";
import type { Blocker } from "react-router-dom";

/**
 * `useBlocker` do react-router v7 EXIGE data router (`createBrowserRouter`). Este app usa
 * `<BrowserRouter>`/`<Routes>` (`src/App.tsx:22,24`), então chamar `useBlocker` aqui lançava
 * `"useBlocker must be used within a data router"` NA RENDERIZAÇÃO — e `LeaveGuard` é montado
 * sem condição em três telas vivas (FormularioTriagem, ConferenciaRecebimento, Configuracoes),
 * que por isso não abriam: o `RouteErrorBoundary` engolia a exceção e mostrava página de erro.
 *
 * `useTemDataRouter()` responde isso LENDO o contexto, que é nulo em vez de lançar. O valor é
 * estável pela vida do app (o router não troca em runtime), então ramificar em dois componentes
 * — cada um chamando seus hooks sem condição — não viola a regra dos hooks.
 */
export function useTemDataRouter(): boolean {
  return useContext(UNSAFE_DataRouterContext) != null;
}

/**
 * Bloqueio de saída com alteração não salva, na parte que funciona sem data router:
 * `beforeunload` cobre F5, fechar a aba e navegar para fora do site.
 *
 * NÃO cobre navegação dentro do app (clicar em outro item do menu). Isso depende de
 * `useBlocker`, logo da migração para data router — etapa U-122 do
 * `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md`, que mexe em `src/App.tsx` e é decisão do dono.
 * Enquanto isso, o aviso no console existe para a limitação não ficar silenciosa.
 */
export function useAvisoAoSair(
  hasChanges: boolean,
  message = "Você tem alterações não salvas. Tem certeza que deseja sair?"
) {
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = message;
        return message;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasChanges, message]);

  // Uma vez por montagem da guarda (ou seja, por visita à tela), não a cada render: avisa sem
  // poluir o console. `useRef` em vez de flag de módulo também mantém o aviso determinístico
  // entre testes, que de outro modo passariam a depender da ordem de execução.
  const jaAvisou = useRef(false);
  useEffect(() => {
    if (hasChanges && !jaAvisou.current) {
      jaAvisou.current = true;
      console.warn(
        "[LeaveGuard] Alterações não salvas: a saída por F5 ou fechar a aba está protegida, " +
          "mas a navegação dentro do app não é barrada — isso exige data router (etapa U-122)."
      );
    }
  }, [hasChanges]);
}

/**
 * Versão completa: `beforeunload` + bloqueio da navegação interna. Só pode ser chamada dentro de
 * um data router; quem decide é `useTemDataRouter()`, no componente.
 */
export function useUnsavedChanges(
  hasChanges: boolean,
  message = "Você tem alterações não salvas. Tem certeza que deseja sair?"
): Blocker {
  useAvisoAoSair(hasChanges, message);

  return useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges && currentLocation.pathname !== nextLocation.pathname
  );
}
