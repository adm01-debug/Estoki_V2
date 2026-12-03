import { useEffect, useState, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Keyboard, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigationShortcuts } from "@/hooks/useNavigationShortcuts";
import { ShortcutsHUDList } from "@/components/common/ShortcutsHUDList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const ShortcutsHUD = memo(function ShortcutsHUD() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  // U-042: lista unica, vinda dos dados de navegacao registrados pelo hook generico.
  const atalhos = useNavigationShortcuts();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // O "?" e do painel global (KeyboardShortcutsHelp); aqui o gatilho e Alt+/
      if (
        e.altKey &&
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 bg-background/80 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-label={t("acessibilidade.atalhos.titulo")}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 z-101 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 p-4"
          >
            <Card className="overflow-hidden rounded-[32px] border-primary/20 shadow-2xl">
              <CardHeader className="border-b border-border/10 bg-muted/20 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-2">
                      <Keyboard className="h-5 w-5 text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-black tracking-tight uppercase">
                        {t("acessibilidade.atalhos.titulo")}
                      </CardTitle>
                      <p className="text-[10px] leading-none font-bold tracking-widest text-muted-foreground uppercase">
                        {t("acessibilidade.atalhos.subtitulo")}
                      </p>
                    </div>
                  </div>
                  <Button
                    aria-label={t("acessibilidade.atalhos.fechar")}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="custom-scrollbar max-h-[60vh] overflow-y-auto p-4">
                  <ShortcutsHUDList atalhos={atalhos} />
                </div>
                <div className="flex items-center justify-center border-t border-border/10 bg-muted/20 p-4">
                  <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                    PROMO BRINDES INTELLIGENCE • OPERAÇÃO DE EXCELÊNCIA
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
});
