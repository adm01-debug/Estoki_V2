import { ArrowLeft } from "lucide-react";
import { cva } from "class-variance-authority";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useBackNavigation } from "@/hooks/useBackNavigation";

/**
 * Moldura compartilhada do Voltar. Exportada para o Voltar do bottom nav
 * (`MobileNavigation`) usar a mesma borda, fundo e anel de foco: antes o
 * desktop tinha moldura e o mobile era so texto, e nao pareciam o mesmo botao.
 */
export const backButtonVariants = cva(
  "border border-border/20 bg-background/50 shadow-xs transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden forced-colors:border-[ButtonBorder]",
  {
    variants: {
      contexto: {
        /** Barra superior / breadcrumb: botao quadrado de icone. */
        barra: "touch-friendly",
        /** Bottom nav mobile: icone sobre rotulo, alvo de toque de 48px. */
        nav: "flex min-h-[48px] min-w-[64px] flex-col items-center justify-center gap-1 rounded-2xl px-2 text-muted-foreground hover:text-primary active:bg-primary/10",
      },
    },
    defaultVariants: { contexto: "barra" },
  }
);

interface BackButtonProps {
  className?: string;
  fallbackPath?: string;
  variant?: "ghost" | "outline" | "default";
  size?: "default" | "sm" | "lg" | "icon";
  /**
   * Rotulo visivel ao lado do icone (some abaixo de `lg`). O chamador passa o
   * crumb anterior para o operador ler para onde o Voltar leva, em vez de
   * adivinhar pelo icone.
   */
  label?: string;
}

/**
 * BackButton Molecule
 * Voltar com deteccao de historico e fallback — a regra mora em
 * `useBackNavigation`, compartilhada com os outros pontos de Voltar do app.
 */
export const BackButton = ({
  className,
  fallbackPath,
  variant = "ghost",
  size = "icon",
  label,
}: BackButtonProps) => {
  const { t } = useTranslation();
  const { voltar, destino, temHistorico } = useBackNavigation({ fallbackPath });

  // Com historico, o destino real e a tela anterior (desconhecida aqui): anunciar
  // o pai calculado seria mentira. Sem historico, o pai E o destino.
  const rotuloDestino =
    label ?? (!temHistorico && destino.chaveRotulo ? t(destino.chaveRotulo) : null);
  const nomeAcessivel = rotuloDestino
    ? t("navegacao.voltarPara", { destino: rotuloDestino })
    : t("navegacao.voltarTelaAnterior");

  return (
    <Tooltip delayDuration={300}>
      <TooltipTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={cn("inline-block", className)}
        >
          <Button
            variant={variant}
            // Com rotulo, o tamanho `icon` (quadrado) cortaria o texto.
            size={label && size === "icon" ? "default" : size}
            onClick={voltar}
            className={cn(backButtonVariants(), label && "gap-2 px-3")}
            aria-label={nomeAcessivel}
          >
            <ArrowLeft className="h-5 w-5" />
            {label && <span className="hidden text-sm font-medium lg:inline">{label}</span>}
          </Button>
        </motion.div>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        className="border-border/40 bg-popover/95 text-[10px] font-bold tracking-wider uppercase backdrop-blur-md"
      >
        {t("navegacao.voltar")}
        <kbd className="ml-2 rounded bg-muted px-1 py-0.5 font-mono text-[10px]">Alt+←</kbd>
      </TooltipContent>
    </Tooltip>
  );
};
