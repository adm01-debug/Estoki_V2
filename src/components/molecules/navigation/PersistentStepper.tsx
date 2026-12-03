import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { haptics } from "@/utils/haptics";

interface Step {
  id: string | number;
  label: string;
  description?: string;
}

interface PersistentStepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
  sticky?: boolean;
  /**
   * Habilita voltar para uma etapa JA concluida. Sem callback, as bolinhas
   * seguem sendo so indicador (nao viram botao falso).
   */
  onStepClick?: (index: number) => void;
}

const BOLINHA_BASE =
  "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all";

export function PersistentStepper({
  steps,
  currentStep,
  className,
  sticky = true,
  onStepClick,
}: PersistentStepperProps) {
  const { t } = useTranslation();
  const etapaAtual = steps[currentStep];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "z-30 w-full border-b border-border/40 bg-background/80 px-4 py-3 backdrop-blur-md transition-all",
        // `top-28`, nao `top-16`: o breadcrumb tambem e sticky em `top-16` e os
        // dois disputavam a mesma faixa, um cobrindo o outro ao rolar.
        sticky && "sticky top-28",
        className
      )}
    >
      {/* Abaixo de `sm` o rotulo das etapas nao cabe: um resumo em texto diz
          onde o operador esta, que a bolinha numerada sozinha nao diz. */}
      {etapaAtual && (
        <p className="mb-2 text-center text-[11px] font-bold text-primary uppercase sm:hidden">
          {t("navegacao.etapaAtual", { atual: currentStep + 1, total: steps.length })}
          <span className="text-muted-foreground"> · {etapaAtual.label}</span>
        </p>
      )}

      <ol
        aria-label={t("navegacao.etapas")}
        className="mx-auto flex max-w-4xl items-center justify-between gap-2"
      >
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          const navegavel = Boolean(onStepClick) && isCompleted;

          const aparencia = cn(
            BOLINHA_BASE,
            isCompleted
              ? "border-primary bg-primary text-primary-foreground"
              : isActive
                ? "border-primary text-primary ring-4 ring-primary/10"
                : "border-muted text-muted-foreground"
          );
          const conteudo = isCompleted ? <Check className="h-4 w-4" /> : index + 1;

          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className="group flex flex-1 items-center gap-2 last:flex-none"
            >
              {/* U-103: a etapa era comunicada so por cor e numero visual. */}
              <span className="sr-only">
                {t("acessibilidade.etapas.atual", {
                  atual: index + 1,
                  total: steps.length,
                  rotulo: step.label,
                })}
              </span>
              <div className="flex flex-col items-center sm:flex-row sm:gap-3">
                {navegavel ? (
                  // Botao real: NAO entra em `aria-hidden` (seria
                  // aria-hidden-focus no axe) — ele se anuncia pelo aria-label.
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      haptics.light();
                      onStepClick?.(index);
                    }}
                    aria-label={t("navegacao.irParaEtapa", { etapa: step.label })}
                    className={cn(
                      aparencia,
                      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
                    )}
                  >
                    {conteudo}
                  </motion.button>
                ) : (
                  <div className={aparencia} aria-hidden="true">
                    {conteudo}
                  </div>
                )}
                {/* Repete em pixels o que o sr-only ja disse em texto. */}
                <div className="hidden sm:block" aria-hidden="true">
                  <p
                    className={cn(
                      "text-[10px] font-black tracking-tighter uppercase transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground/60"
                    )}
                  >
                    {step.label}
                  </p>
                  {isActive && step.description && (
                    <motion.p
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="line-clamp-1 text-[9px] text-muted-foreground"
                    >
                      {step.description}
                    </motion.p>
                  )}
                </div>
              </div>

              {index < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="mx-2 h-[2px] flex-1 overflow-hidden rounded-full bg-muted/30"
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: isCompleted ? "100%" : isActive ? "50%" : "0%" }}
                    className="h-full bg-primary/40"
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
