import { ChevronRight, Home, MoreHorizontal } from "lucide-react";
import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { haptics } from "@/utils/haptics";
import { BackButton } from "@/components/molecules/navigation/BackButton";
import { useTitulosDeCrumb } from "@/components/common/BreadcrumbTitleContext";
import { dividirCrumbs, montarCrumbs, type Crumb } from "@/lib/navigation/breadcrumbLabels";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BreadcrumbsProps {
  className?: string;
}

/** Alvo de toque e anel de foco comuns aos links da trilha. */
const LINK_BASE =
  "inline-flex min-h-6 items-center rounded-md transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden hover:bg-primary/10 hover:text-primary";

export function Breadcrumbs({ className }: BreadcrumbsProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const pathname = location.pathname;
  const titulosPublicados = useTitulosDeCrumb();

  const crumbs = useMemo(
    () =>
      montarCrumbs(pathname, {
        titulosPublicados,
        rotuloDetalhes: t("navegacao.detalhes"),
        rotuloInicio: t("navegacao.destinos.inicio"),
      }),
    [pathname, titulosPublicados, t]
  );

  // Don't show on home or dashboard, or when there's only the root item
  if (pathname === "/" || pathname === "/dashboard" || crumbs.length <= 1) return null;

  const { visiveis, ocultos } = dividirCrumbs(crumbs);

  const renderLink = (crumb: Crumb) => (
    <Link
      to={crumb.href as string}
      onClick={() => haptics.light()}
      className={cn(LINK_BASE, "px-3 py-1.5 text-xs font-medium active:scale-95")}
    >
      {crumb.label}
    </Link>
  );

  return (
    // `initial={false}`: a trilha nasce no lugar. Com variantes de entrada e
    // stagger, cada navegacao redesenhava os crumbs um a um e a barra piscava.
    <motion.nav
      initial={false}
      aria-label={t("navegacao.trilha")}
      className={cn(
        "sticky top-16 z-30 flex items-center gap-3 border-b border-border/5 bg-background/50 px-4 py-2 text-sm text-muted-foreground shadow-xs backdrop-blur-xs lg:px-6",
        className
      )}
    >
      <BackButton size="sm" variant="ghost" className="transition-colors hover:bg-primary/10" />

      <div className="mx-1 h-4 w-px shrink-0 bg-border/20" />

      <ol className="no-scrollbar flex list-none items-center gap-1 overflow-x-auto py-1 pr-4">
        {visiveis.map((crumb, i) => (
          <motion.li
            key={crumb.href ?? `atual-${crumb.label}`}
            className="group/crumb flex items-center gap-1.5 whitespace-nowrap"
          >
            {i > 0 && (
              <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/30 transition-colors group-hover/crumb:text-primary/50" />
            )}
            {i === 0 ? (
              <Link
                to="/"
                onClick={() => haptics.light()}
                className={cn(LINK_BASE, "group/home min-w-6 justify-center p-1.5 active:scale-90")}
                title={t("navegacao.paginaInicial")}
              >
                <Home className="h-3.5 w-3.5 transition-transform group-hover/home:scale-110" />
              </Link>
            ) : crumb.href ? (
              renderLink(crumb)
            ) : (
              <span
                aria-current="page"
                className="rounded-md border border-primary/10 bg-primary/5 px-2.5 py-1 text-xs font-bold text-foreground shadow-xs backdrop-blur-md forced-colors:border-[CanvasText]"
              >
                {crumb.label}
              </span>
            )}

            {/* Meio da trilha colapsado: fica no menu, sem roubar a largura da tela atual. */}
            {i === 0 && ocultos.length > 0 && (
              <>
                <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/30" />
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={cn(LINK_BASE, "min-w-6 justify-center p-1.5")}
                    aria-label={t("navegacao.mostrarCaminhoOculto")}
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-40">
                    {ocultos.map((oculto) => (
                      <DropdownMenuItem key={oculto.href ?? oculto.label} asChild>
                        <Link to={oculto.href as string} onClick={() => haptics.light()}>
                          {oculto.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </motion.li>
        ))}
      </ol>
    </motion.nav>
  );
}

export default Breadcrumbs;
