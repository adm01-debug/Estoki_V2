import { memo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Box, X, ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { haptics } from "@/utils/haptics";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { mobileNavItemsParaPapel, fabActions } from "@/components/layout/sidebar";
import { backButtonVariants } from "@/components/molecules/navigation/BackButton";
import { FocusTrap } from "@/components/a11y/FocusTrap";
import {
  MobileNavItem,
  MOBILE_NAV_ALVO,
  MOBILE_NAV_ROTULO,
} from "@/components/organisms/layout/MobileNavItem";

// U-116: id do painel de acoes rapidas, ligado ao FAB via aria-controls.
const FAB_PAINEL_ID = "mobile-fab-painel";

interface MobileNavigationProps {
  fabOpen: boolean;
  setFabOpen: (open: boolean) => void;
  pathname: string;
  onNavigate: (path: string) => void;
  onBack?: () => void;
}

/**
 * MobileNavigation Organism
 * Optimized for mobile touch experience with FAB and bottom nav.
 */
export const MobileNavigation = memo(function MobileNavigation({
  fabOpen,
  setFabOpen,
  pathname,
  onNavigate,
  onBack,
}: MobileNavigationProps) {
  const { t } = useTranslation();
  const { role } = useAuth();
  const itens = mobileNavItemsParaPapel(role);
  const fabButtonRef = useRef<HTMLButtonElement>(null);

  // U-116: Escape fecha o painel do FAB, igual ao clique fora.
  useEffect(() => {
    if (!fabOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFabOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [fabOpen, setFabOpen]);

  // U-116: devolve o foco ao FAB quando o painel fecha.
  useEffect(() => {
    if (!fabOpen) return;
    const fab = fabButtonRef.current;
    return () => fab?.focus();
  }, [fabOpen]);

  return (
    <>
      {/* FAB Overlay */}
      <AnimatePresence>
        {fabOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFabOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* FAB Quick Actions */}
      <AnimatePresence>
        {fabOpen && (
          <FocusTrap
            active={fabOpen}
            className="fixed bottom-24 left-1/2 z-50 w-full max-w-[calc(100%-2rem)] -translate-x-1/2 lg:hidden"
          >
            <div
              id={FAB_PAINEL_ID}
              role="dialog"
              aria-modal="true"
              aria-label={t("navegacao.acoesRapidas")}
            >
              <motion.div
                className="flex flex-wrap justify-center gap-3 rounded-3xl border border-border/50 bg-card/95 p-4 shadow-2xl backdrop-blur-xl"
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                {fabActions.map((action, i) => (
                  <motion.button
                    key={action.path}
                    type="button"
                    onClick={() => {
                      haptics.light();
                      setFabOpen(false);
                      onNavigate(action.path);
                    }}
                    className="flex w-[72px] flex-col items-center gap-2 rounded-2xl py-3 transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden active:scale-95 sm:w-20"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
                      <action.icon className="h-6 w-6 text-primary" />
                    </div>
                    <span className="line-clamp-1 px-1 text-center text-[10px] font-bold text-foreground">
                      {action.label}
                    </span>
                  </motion.button>
                ))}
              </motion.div>
            </div>
          </FocusTrap>
        )}
      </AnimatePresence>

      {/* Bottom Navigation (Mobile) */}
      <nav
        id="main-nav"
        tabIndex={-1}
        className="fixed right-0 bottom-0 left-0 z-40 px-4 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden"
        aria-label={t("navegacao.navegacaoMobile")}
      >
        <div className="absolute inset-0 border-t border-border/10 bg-background/80 shadow-[0_-8px_30px_rgb(0,0,0,0.12)] backdrop-blur-2xl" />
        <div className="relative mx-auto flex h-16 max-w-md items-center justify-between px-1">
          {/* Contextual Back/Hub Button */}
          {pathname === "/" || pathname === "/dashboard" ? (
            <motion.button
              type="button"
              onClick={() => {
                haptics.light();
                onNavigate("/hub");
              }}
              whileTap={{ scale: 0.85 }}
              className={cn(MOBILE_NAV_ALVO, "text-muted-foreground hover:text-primary")}
              aria-label={t("navegacao.hub")}
            >
              <Box className="h-6 w-6 opacity-70" />
              <span className={cn(MOBILE_NAV_ROTULO, "font-extrabold")}>{t("navegacao.hub")}</span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              onClick={() => {
                haptics.back();
                onBack?.();
              }}
              whileTap={{ scale: 0.85 }}
              className={backButtonVariants({ contexto: "nav" })}
              aria-label={t("navegacao.voltarTelaAnterior")}
            >
              <ArrowLeft className="h-6 w-6" />
              <span className={cn(MOBILE_NAV_ROTULO, "font-extrabold")}>
                {t("navegacao.voltar")}
              </span>
            </motion.button>
          )}

          {itens.slice(0, 2).map((item) => (
            <MobileNavItem
              key={item.path}
              item={item}
              isActive={pathname === item.path}
              layoutId="mobile-indicator-esquerda"
              onNavigate={onNavigate}
            />
          ))}

          {/* FAB Center Action */}
          <div className="relative -mt-10">
            <motion.button
              ref={fabButtonRef}
              type="button"
              onClick={() => {
                haptics.medium();
                setFabOpen(!fabOpen);
              }}
              whileTap={{ scale: 0.85 }}
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-4xl border-4 border-background shadow-glow-lg transition-all duration-500 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden",
                fabOpen ? "scale-90 rotate-45 bg-destructive" : "bg-primary"
              )}
              aria-label={fabOpen ? t("navegacao.fecharAcoesRapidas") : t("navegacao.acoesRapidas")}
              aria-expanded={fabOpen}
              aria-controls={FAB_PAINEL_ID}
            >
              <motion.div animate={{ rotate: fabOpen ? 45 : 0 }} transition={{ duration: 0.3 }}>
                {fabOpen ? (
                  <X className="h-7 w-7 text-destructive-foreground" />
                ) : (
                  <Box className="h-7 w-7 text-primary-foreground" />
                )}
              </motion.div>
            </motion.button>
          </div>

          {/* Indicador com namespace proprio por metade: as duas metades usavam o
              mesmo `layoutId` e o traco de ativo atravessava o FAB voando. */}
          {itens.slice(2, 4).map((item) => (
            <MobileNavItem
              key={item.path}
              item={item}
              isActive={pathname === item.path}
              layoutId="mobile-indicator-direita"
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </nav>
    </>
  );
});
