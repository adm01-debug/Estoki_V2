import { Suspense, lazy, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GlobalSearch } from "@/components/common/GlobalSearch";
import { RecentRoutes } from "@/components/common/RecentRoutes";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { UserMenu } from "@/components/layout/header/UserMenu";
import { TenantSwitcher } from "@/components/layout/header/TenantSwitcher";
import { FilialSwitcher } from "@/components/layout/header/FilialSwitcher";
import { BackButton } from "@/components/molecules/navigation/BackButton";
import { cn } from "@/lib/utils";
import { WMSStatusBadge } from "@/components/common/WMSStatusBadge";
const PresenceAvatars = lazy(() =>
  import("@/components/common/PresenceAvatars").then((m) => ({ default: m.PresenceAvatars }))
);

interface HeaderProps {
  mainPadding: string;
  onOpenMobileMenu: () => void;
  shouldShowBack: boolean;
  title?: string;
  rightAction?: React.ReactNode;
  userName: string;
  userEmail: string;
  currentRole: string;
  onLogout: () => void;
  isHome?: boolean;
  avatarUrl?: string | null;
}

/**
 * Header Organism
 * Centralizes top navigation and global actions.
 */
export const Header = memo(function Header({
  mainPadding,
  onOpenMobileMenu,
  shouldShowBack,
  title,
  rightAction,
  userName,
  userEmail,
  currentRole,
  onLogout,
  isHome,
  avatarUrl,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/10">
      <div className="absolute inset-0 bg-background/60 backdrop-blur-2xl supports-backdrop-filter:bg-background/60" />
      <div className="absolute right-0 bottom-0 left-0 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent opacity-50" />
      <div
        className={cn(
          "relative mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 transition-all duration-500 ease-in-out lg:px-6",
          mainPadding
        )}
      >
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenMobileMenu}
            className="touch-friendly hover:bg-primary/10 lg:hidden"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <AnimatePresence mode="wait">
            {shouldShowBack && (
              <motion.div
                initial={{ opacity: 0, x: -10, width: 0 }}
                animate={{ opacity: 1, x: 0, width: "auto" }}
                exit={{ opacity: 0, x: -10, width: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="flex items-center"
              >
                <BackButton />
              </motion.div>
            )}
          </AnimatePresence>

          {isHome && (
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-primary to-primary/60 shadow-glow-sm">
                <Box className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="hidden gradient-text font-extrabold text-foreground uppercase sm:block">
                Promo Brindes
              </span>
            </div>
          )}
          {/* U-068: o h1 da página é o do conteúdo; aqui o título é só eco visual. */}
          {title && (
            <p className="hidden text-xl font-bold tracking-tight text-foreground sm:block">
              {title}
            </p>
          )}
        </div>

        <div className="flex items-center gap-0.5">
          <div className="mr-2 hidden items-center gap-2 sm:flex">
            <Suspense fallback={null}>
              <PresenceAvatars />
            </Suspense>
            <div className="mx-1 hidden h-4 w-px bg-border/40 md:block" />
            <div className="hidden md:block">
              <WMSStatusBadge />
            </div>
          </div>
          <GlobalSearch />
          <RecentRoutes />
          {/* F379: os dois seletores existiam em src/components/layout/header/ e so eram
              montados pelo Header orfao daquela pasta (:129-130). O header vivo nunca
              teve troca de unidade nem de filial: `useFilialAtual` alimenta 11 hooks de
              dado e caia sempre na primeira filial em ordem de codigo. */}
          <div className="hidden items-center gap-1 md:flex">
            <TenantSwitcher />
            <FilialSwitcher />
          </div>
          <LanguageSwitcher />
          <div role="group" aria-label="Ações rápidas" className="flex items-center gap-0.5">
            <NotificationCenter />
            <ThemeToggle />
          </div>
          {rightAction}
          <div className="ml-1 border-l border-border/40 pl-2">
            <UserMenu
              userName={userName}
              userEmail={userEmail}
              currentRole={currentRole}
              avatarUrl={avatarUrl}
              onLogout={onLogout}
            />
          </div>
        </div>
      </div>
    </header>
  );
});
