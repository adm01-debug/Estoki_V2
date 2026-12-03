import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const SELETOR_FOCAVEL =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface MobileMenuDrawerProps {
  aberto: boolean;
  onFechar: () => void;
  children: ReactNode;
}

/**
 * Gaveta de navegação do mobile (U-084).
 *
 * Antes era um `motion.aside` solto no AppLayout: fechava só por clique no
 * overlay, não respondia a Escape, não se anunciava como diálogo e deixava o
 * Tab passear pelo conteúdo atrás. Aqui ganha `role="dialog"`/`aria-modal`,
 * Escape, foco inicial dentro da gaveta, Tab preso e devolução do foco.
 */
export function MobileMenuDrawer({ aberto, onFechar, children }: MobileMenuDrawerProps) {
  const { t } = useTranslation();
  const gavetaRef = useRef<HTMLDivElement>(null);
  const focoAnterior = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!aberto) return;

    focoAnterior.current = document.activeElement as HTMLElement | null;
    const focaveis = () =>
      Array.from(gavetaRef.current?.querySelectorAll<HTMLElement>(SELETOR_FOCAVEL) ?? []);
    focaveis()[0]?.focus();

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onFechar();
        return;
      }
      if (e.key !== "Tab") return;
      const lista = focaveis();
      if (lista.length === 0) return;
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      } else if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      }
    };

    document.addEventListener("keydown", aoTeclar, true);
    return () => {
      document.removeEventListener("keydown", aoTeclar, true);
      focoAnterior.current?.focus?.();
    };
  }, [aberto, onFechar]);

  return (
    <AnimatePresence>
      {aberto && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onFechar}
          />
          <motion.div
            className="fixed top-0 left-0 z-50 h-full w-[280px] lg:hidden"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div
              ref={gavetaRef}
              role="dialog"
              aria-modal="true"
              aria-label={t("layout.menuNavegacao")}
              className="flex h-full w-full flex-col bg-sidebar shadow-2xl"
            >
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
