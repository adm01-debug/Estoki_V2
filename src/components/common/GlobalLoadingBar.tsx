import { useEffect, useRef, useState } from "react";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

/** Teto do sinal de navegação quando a rota nova não dispara busca nenhuma. */
const DURACAO_NAVEGACAO_MS = 800;
/** Tempo entre chegar a 100% e sair de cena. */
const DURACAO_FECHAMENTO_MS = 220;

export function GlobalLoadingBar() {
  const isFetching = useIsFetching();
  const isMutating = useIsMutating();
  const buscandoDados = isFetching > 0 || isMutating > 0;

  const { pathname } = useLocation();
  const [navegando, setNavegando] = useState(false);
  const rotaInicial = useRef(true);

  // U-062: troca de rota (chunk em Suspense) é sinal de navegação, não de refetch.
  useEffect(() => {
    if (rotaInicial.current) {
      rotaInicial.current = false;
      return;
    }
    setNavegando(true);
    const id = window.setTimeout(() => setNavegando(false), DURACAO_NAVEGACAO_MS);
    return () => window.clearTimeout(id);
  }, [pathname]);

  const ativo = buscandoDados || navegando;
  const [visivel, setVisivel] = useState(false);

  // U-061: só completa para 100% quando os contadores zeram; antes disso para em 90%.
  useEffect(() => {
    if (ativo) {
      setVisivel(true);
      return;
    }
    if (!visivel) return;
    const id = window.setTimeout(() => setVisivel(false), DURACAO_FECHAMENTO_MS);
    return () => window.clearTimeout(id);
  }, [ativo, visivel]);

  return (
    <AnimatePresence>
      {visivel && (
        <motion.div
          data-testid="barra-carregamento"
          aria-hidden="true"
          initial={{ width: "0%", opacity: 0 }}
          animate={{ width: ativo ? "90%" : "100%", opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            width: { duration: ativo ? 0.8 : 0.15, ease: "circOut" },
            opacity: { duration: 0.15 },
          }}
          className={cn(
            "fixed top-0 left-0 z-9999 h-0.5",
            navegando
              ? "bg-linear-to-r from-primary/50 via-primary to-primary/50 shadow-[0_0_12px_hsl(var(--primary)/0.5)]"
              : "bg-linear-to-r from-muted-foreground/20 via-muted-foreground/60 to-muted-foreground/20"
          )}
        />
      )}
    </AnimatePresence>
  );
}
