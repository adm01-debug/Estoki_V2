import { memo } from "react";
import { motion } from "framer-motion";
import { haptics } from "@/utils/haptics";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/components/layout/sidebar";

/**
 * Classe do alvo do bottom nav: 48px de alvo de toque e anel de foco visivel.
 * Estes botoes nao passam pelo `Button` de `ui/button`, entao nao herdavam
 * `focus-visible` nenhum — quem navega por teclado nao via onde estava.
 */
export const MOBILE_NAV_ALVO =
  "relative flex min-h-[48px] min-w-[64px] flex-col items-center justify-center gap-1 rounded-2xl px-2 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden";

/**
 * Rotulo do bottom nav: 11px, sem `tracking-tighter` e com duas linhas
 * permitidas. Em 10px com tracking negativo e caixa alta, rotulo de palavra
 * longa ficava ilegivel no celular do armazem.
 */
export const MOBILE_NAV_ROTULO = "line-clamp-2 text-center text-[11px] leading-tight uppercase";

interface MobileNavItemProps {
  item: NavItem;
  isActive: boolean;
  /** Namespace do indicador: cada metade do nav tem o seu (o FAB fica no meio). */
  layoutId: string;
  onNavigate: (path: string) => void;
}

export const MobileNavItem = memo(function MobileNavItem({
  item,
  isActive,
  layoutId,
  onNavigate,
}: MobileNavItemProps) {
  return (
    <motion.button
      type="button"
      onClick={() => {
        haptics.light();
        onNavigate(item.path);
      }}
      whileTap={{ scale: 0.9 }}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        MOBILE_NAV_ALVO,
        isActive
          ? "bg-primary/5 text-primary forced-colors:border forced-colors:border-[Highlight]"
          : "text-muted-foreground"
      )}
    >
      {isActive && (
        <motion.div
          layoutId={layoutId}
          className="absolute -top-2 h-1 w-8 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))] forced-colors:bg-[Highlight]"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
      <item.icon
        className={cn("h-6 w-6", isActive && "drop-shadow-[0_0_8px_hsl(var(--primary)/0.5)]")}
      />
      <span className={cn(MOBILE_NAV_ROTULO, isActive ? "font-black" : "font-bold")}>
        {item.label}
      </span>
    </motion.button>
  );
});
