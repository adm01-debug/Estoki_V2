/**
 * Atalhos globais de navegacao, declarados como dados.
 *
 * U-042: substitui o hook fixo `useKeyboardShortcuts.ts`, que tinha o proprio
 * matcher de teclas (duplicando `use-keyboard-shortcuts.ts`) e a propria lista
 * fechada. Aqui a lista e dado e o registro vai pelo hook generico.
 * U-045: a acao de cada atalho so navega — os 7 `toast.info` de "Navegando
 * para ..." sairam; quem anuncia a troca de rota e a regiao aria-live do shell.
 * U-044: a lista inclui os atalhos tratados fora deste hook (Alt+seta e Alt+/)
 * e o gesto de voltar, marcados com `apenasDocumentacao`, para que o painel de
 * atalhos consiga mostrar tudo o que existe de verdade.
 * U-041 (lote E): o modificador e Alt, nao Ctrl. Ctrl+R, Ctrl+F e Ctrl+T sao do
 * navegador (recarregar, buscar na pagina, nova aba) e o app os sequestrava;
 * Cmd+letra e do macOS pelo mesmo motivo. Alt+S substitui o Ctrl+Shift+S do
 * scanner, que era a unica combinacao de tres teclas da lista.
 */
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  useKeyboardShortcuts,
  type ModifierKey,
  type ShortcutConfig,
} from "@/hooks/use-keyboard-shortcuts";

export type { ModifierKey };

export type CategoriaAtalho = "navegacao" | "acoes" | "ajuda" | "gestos";

export interface AtalhoNavegacao {
  /** Tecla principal (normalizada pelo hook generico). */
  key: string;
  modifiers: ModifierKey[];
  /** Chave i18n da descricao, sempre sob o namespace `acessibilidade`. */
  descricaoKey: string;
  categoria: CategoriaAtalho;
  /** Rotulo visivel da tecla, quando diferente de `key`. */
  teclaVisivel?: string;
  /** Rota de destino. */
  path?: string;
  /** Evento global emitido no `window`, para atalho que nao navega. */
  evento?: string;
  /** Tratado em outro lugar (ou gesto): entra na lista, nao no listener. */
  apenasDocumentacao?: boolean;
}

export const ATALHOS_NAVEGACAO: readonly AtalhoNavegacao[] = [
  {
    key: "h",
    modifiers: ["alt"],
    path: "/",
    descricaoKey: "acessibilidade.atalhos.inicio",
    categoria: "navegacao",
  },
  {
    key: "d",
    modifiers: ["alt"],
    path: "/dashboard",
    descricaoKey: "acessibilidade.atalhos.dashboard",
    categoria: "navegacao",
  },
  {
    key: "r",
    modifiers: ["alt"],
    path: "/recebimento",
    descricaoKey: "acessibilidade.atalhos.recebimento",
    categoria: "navegacao",
  },
  {
    key: "t",
    modifiers: ["alt"],
    path: "/triagem",
    descricaoKey: "acessibilidade.atalhos.triagem",
    categoria: "navegacao",
  },
  {
    key: "e",
    modifiers: ["alt"],
    path: "/estoque",
    descricaoKey: "acessibilidade.atalhos.estoque",
    categoria: "navegacao",
  },
  {
    key: "l",
    modifiers: ["alt"],
    path: "/admin/auditoria",
    descricaoKey: "acessibilidade.atalhos.auditoria",
    categoria: "navegacao",
  },
  {
    key: "s",
    modifiers: ["alt"],
    path: "/scanner",
    descricaoKey: "acessibilidade.atalhos.scanner",
    categoria: "navegacao",
  },
  {
    key: "f",
    modifiers: ["alt"],
    evento: "open-global-search",
    descricaoKey: "acessibilidade.atalhos.buscaRapida",
    categoria: "acoes",
  },
  // Tratado em src/hooks/useAppLayoutState.ts (handler de Alt+seta esquerda).
  {
    key: "ArrowLeft",
    modifiers: ["alt"],
    teclaVisivel: "←",
    descricaoKey: "acessibilidade.atalhos.voltar",
    categoria: "navegacao",
    apenasDocumentacao: true,
  },
  // Tratado no proprio ShortcutsHUD (abre/fecha este painel).
  {
    key: "/",
    modifiers: ["alt"],
    descricaoKey: "acessibilidade.atalhos.painelAtalhos",
    categoria: "ajuda",
    apenasDocumentacao: true,
  },
  // Gesto, tratado em src/hooks/useSwipeBack.ts.
  {
    key: "swipe-direita",
    modifiers: [],
    descricaoKey: "acessibilidade.gestos.voltar",
    categoria: "gestos",
    apenasDocumentacao: true,
  },
];

/** Registra os atalhos acionaveis e devolve a lista completa para exibicao. */
export function useNavigationShortcuts(): readonly AtalhoNavegacao[] {
  const navigate = useNavigate();

  const configs = useMemo<ShortcutConfig[]>(
    () =>
      ATALHOS_NAVEGACAO.filter((atalho) => !atalho.apenasDocumentacao).map((atalho) => ({
        key: atalho.key,
        modifiers: atalho.modifiers,
        handler: () => {
          if (atalho.path) {
            navigate(atalho.path);
          } else if (atalho.evento) {
            window.dispatchEvent(new CustomEvent(atalho.evento));
          }
        },
      })),
    [navigate]
  );

  useKeyboardShortcuts(configs);

  return ATALHOS_NAVEGACAO;
}
