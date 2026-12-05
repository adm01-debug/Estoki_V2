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
import { ATALHOS_NAVEGACAO } from "@/hooks/useNavigationShortcuts";

interface ShortcutItem {
  keys: string[];
  descricaoKey: string;
  categoriaKey: string;
}

const ROTULO_MODIFICADOR: Record<string, string> = {
  alt: "Alt",
  ctrl: "Ctrl",
  meta: "Cmd",
  shift: "Shift",
};

// F355: o painel exibia uma lista propria, presa no Ctrl de antes do U-041
// (Ctrl+Shift+X para /expedicao, rota que nao existe mais). Agora a lista vem
// de ATALHOS_NAVEGACAO — a mesma que registra os listeners.
const shortcuts: ShortcutItem[] = ATALHOS_NAVEGACAO.map((atalho) => ({
  // Gesto nao tem tecla: `swipe-direita` vira descricao sem kbd.
  keys: atalho.key.startsWith("swipe")
    ? []
    : [
        ...atalho.modifiers.map((m) => ROTULO_MODIFICADOR[m] ?? m),
        atalho.teclaVisivel ?? atalho.key,
      ],
  descricaoKey: atalho.descricaoKey,
  categoriaKey: `acessibilidade.categorias.${atalho.categoria}`,
}));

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

  // U-044: Alt+seta e o gesto de voltar nao tem atalho registrado aqui; entram
  // pela propria lista de dados. Aqui so aplicamos a traducao e o agrupamento.
  const todosOsAtalhos = useMemo<ShortcutItem[]>(
    () =>
      shortcuts.map((item) => ({
        ...item,
        description: t(item.descricaoKey),
        category: t(item.categoriaKey),
      })),
    [t]
  );

  const groupedShortcuts = todosOsAtalhos.reduce(
    (acc, item) => {
      const category = item.categoriaKey || t("acessibilidade.categorias.outros");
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
                    <span className="text-sm">{item.descricaoKey}</span>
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
