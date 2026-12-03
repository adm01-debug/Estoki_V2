import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { GLOBAL_SHORTCUTS } from "@/hooks/use-keyboard-shortcuts";

interface ShortcutItem {
  keys: string[];
  description: string;
  category?: string;
}

const shortcuts: ShortcutItem[] = [
  { keys: ["⌘", "K"], description: "Abrir busca global", category: "Navegação" },
  { keys: ["⌘", "N"], description: "Criar novo item", category: "Ações" },
  { keys: ["⌘", "S"], description: "Salvar", category: "Ações" },
  { keys: ["Esc"], description: "Cancelar / Fechar", category: "Ações" },
  { keys: ["⌘", "⇧", "H"], description: "Ir para Home", category: "Navegação" },
  { keys: ["⌘", "⇧", "I"], description: "Ir para Inventário", category: "Navegação" },
  { keys: ["⌘", "⇧", "E"], description: "Ir para Recebimento", category: "Navegação" },
  { keys: ["⌘", "⇧", "X"], description: "Ir para Expedição", category: "Navegação" },
  { keys: ["⌘", "R"], description: "Atualizar dados", category: "Ações" },
  { keys: ["?"], description: "Mostrar ajuda de atalhos", category: "Ajuda" },
  { keys: ["Alt", "/"], description: "Painel rápido de atalhos", category: "Ajuda" },
];

function KeyboardKey({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded border bg-muted px-1.5 font-mono text-xs">
      {children}
    </kbd>
  );
}

export function KeyboardShortcutsHelp({
  open: controlledOpen,
  onOpenChange,
  withTrigger = true,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Quando `false`, nenhum botão gatilho é renderizado — o diálogo abre só
   * programaticamente (atalho "?"). Usado pelo `KeyboardShortcuts` global: o
   * gatilho ficava como primeiro elemento focável da página, antes dos
   * skip-links, e invisível (atrás da sidebar).
   */
  withTrigger?: boolean;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const { t } = useTranslation();
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  // U-044: Alt+seta esquerda (tratado em useAppLayoutState) e o gesto de voltar
  // (useSwipeBack) existiam no codigo e nao apareciam em nenhum painel.
  const todosOsAtalhos = useMemo<ShortcutItem[]>(
    () => [
      ...shortcuts,
      {
        keys: ["Alt", "←"],
        description: t("acessibilidade.atalhos.voltar"),
        category: "Navegação",
      },
      {
        keys: [],
        description: t("acessibilidade.gestos.voltar"),
        category: t("acessibilidade.categorias.gestos"),
      },
    ],
    [t]
  );

  const groupedShortcuts = todosOsAtalhos.reduce(
    (acc, item) => {
      const category = item.category || "Outros";
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    },
    {} as Record<string, ShortcutItem[]>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {withTrigger && (
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2" aria-label="Atalhos de teclado">
            <Keyboard className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Atalhos</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent aria-describedby={undefined} className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Atalhos de Teclado
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {Object.entries(groupedShortcuts).map(([category, items]) => (
            <div key={category}>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">{category}</h3>
              <div className="space-y-2">
                {items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between py-1">
                    <span className="text-sm">{item.description}</span>
                    <div className="flex items-center gap-1">
                      {item.keys.map((key, i) => (
                        <React.Fragment key={i}>
                          <KeyboardKey>{key}</KeyboardKey>
                          {i < item.keys.length - 1 && (
                            <span className="text-muted-foreground">+</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Pressione <KeyboardKey>?</KeyboardKey> a qualquer momento para ver esta ajuda
        </p>
      </DialogContent>
    </Dialog>
  );
}

export default KeyboardShortcutsHelp;
