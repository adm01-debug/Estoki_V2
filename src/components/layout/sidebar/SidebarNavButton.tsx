import { memo, useCallback, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import type { NavItem } from "./sidebarNavData";
import { useSound } from "@/hooks/useSound";
import { useHaptics } from "@/hooks/useHaptics";
import { somDeNavegacaoAtivo } from "@/lib/navigation/navPrefs";

const LinkAnimado = motion.create(Link);

interface SidebarNavButtonProps {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
  collapsed: boolean;
  onHover?: (path: string) => void;
  /**
   * Namespace do `layoutId` do indicador de ativo. Vem da Sidebar porque o
   * layout monta duas (desktop e drawer mobile) ao mesmo tempo e um id unico
   * faz o traco de ativo voar de uma para a outra.
   */
  indicadorId?: string;
}

export const SidebarNavButton = memo(function SidebarNavButton({
  item,
  isActive,
  onClick,
  collapsed,
  onHover,
  indicadorId = "sidebar-indicator",
}: SidebarNavButtonProps) {
  const { play } = useSound();
  const haptics = useHaptics();

  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      haptics.light();
      // Som da navegacao e opt-in (`/configuracoes` > Preferencias): antes tocava
      // em todo clique de menu, sem nenhuma forma de desligar.
      if (somDeNavegacaoAtivo()) play("notification", 0.1);

      // Ctrl/Cmd/Shift/Alt-clique e botao do meio: deixa o navegador abrir em
      // nova aba/janela, que e o que o `<a href>` passou a permitir.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      // O resto da navegacao continua no dono do estado do layout (ele tambem
      // fecha o drawer no mobile), entao o Link nao navega por conta propria.
      event.preventDefault();
      onClick();
    },
    [haptics, play, onClick]
  );

  const className = cn(
    "w-full min-h-11 flex items-center gap-3 rounded-xl transition-all duration-300 group relative overflow-hidden", // U-074: toque WCAG também expandido
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden",
    collapsed ? "px-0 h-11 w-11 mx-auto justify-center" : "px-3 py-2.5",
    isActive
      ? "bg-primary/15 text-primary-bright forced-colors:border forced-colors:border-[Highlight]"
      : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/80"
  );

  const content = (
    <>
      {isActive && (
        <motion.div
          layoutId={indicadorId}
          className="absolute top-1/2 left-0 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-primary forced-colors:bg-[Highlight]"
          transition={{ type: "spring", stiffness: 350, damping: 30 }}
        />
      )}
      <div
        className={cn(
          "relative flex items-center justify-center",
          isActive && "drop-shadow-[0_0_6px_hsl(var(--primary)/0.5)]"
        )}
      >
        <item.icon
          className={cn(
            "h-[18px] w-[18px] shrink-0 transition-all duration-200",
            isActive
              ? "text-primary-bright"
              : "text-sidebar-foreground/70 group-hover:text-sidebar-foreground/70"
          )}
          strokeWidth={isActive ? 2.5 : 2} // U-073: ativo não é só cor — traço mais grosso
        />
      </div>
      {!collapsed && (
        // Rotulo longo ("Recebimento e Conferência") era cortado por `truncate`
        // e o operador lia "Recebimento e Confer...": duas linhas em vez de corte.
        <span
          className={cn(
            "line-clamp-2 min-h-5 text-left text-sm leading-tight transition-colors",
            isActive ? "font-semibold" : "font-medium"
          )}
        >
          {item.label}
        </span>
      )}
      {item.badge && item.badge > 0 && !collapsed && (
        <span className="ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground">
          {item.badge}
        </span>
      )}
    </>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <Link
            to={item.path}
            onClick={handleClick}
            onMouseEnter={() => onHover?.(item.path)}
            data-tour={item.tour}
            className={className}
            aria-current={isActive ? "page" : undefined}
          >
            {content}
          </Link>
        </TooltipTrigger>
        <TooltipContent
          side="right"
          className="border-border bg-popover font-medium text-popover-foreground"
        >
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <LinkAnimado
      to={item.path}
      data-tour={item.tour}
      onClick={handleClick}
      onMouseEnter={() => onHover?.(item.path)}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.97 }}
      className={className}
      aria-current={isActive ? "page" : undefined}
    >
      {content}
    </LinkAnimado>
  );
});
