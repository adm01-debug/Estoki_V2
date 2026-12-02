import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

interface Step {
  id: string | number;
  label: string;
  description?: string;
}

interface StepProgressProps {
  steps: Step[];
  currentStep: number; // 0-indexed
  className?: string;
}

export function StepProgress({ steps, currentStep, className }: StepProgressProps) {
  const { t } = useTranslation();

  return (
    <div className={cn("w-full py-4", className)}>
      {/* A linha fica FORA da lista: filho de ol que nao seja li e violacao de
          marcacao (regra "list" do axe). */}
      <div className="relative">
        {/* U-103: o trilho e a unica representacao do progresso — sem role de
            progressbar o leitor de tela nao anunciava etapa nenhuma. */}
        <div
          role="progressbar"
          aria-label={t("acessibilidade.etapas.progresso")}
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={currentStep + 1}
          aria-valuetext={t("acessibilidade.etapas.atual", {
            atual: currentStep + 1,
            total: steps.length,
            rotulo: steps[currentStep]?.label ?? "",
          })}
          className="absolute top-5 right-0 left-0 -z-10 mx-6 h-0.5 bg-muted"
        >
          <motion.div
            className="h-full bg-primary"
            initial={{ width: "0%" }}
            animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>

        <ol className="relative flex justify-between">
          {steps.map((step, index) => {
            const isCompleted = index < currentStep;
            const isActive = index === currentStep;

            return (
              <li
                key={step.id}
                aria-current={isActive ? "step" : undefined}
                className="flex flex-1 flex-col items-center"
              >
                <span className="sr-only">
                  {t("acessibilidade.etapas.atual", {
                    atual: index + 1,
                    total: steps.length,
                    rotulo: step.label,
                  })}
                </span>
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    backgroundColor: isCompleted || isActive ? "var(--primary)" : "var(--muted)",
                    scale: isActive ? 1.2 : 1,
                  }}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold shadow-xs transition-colors",
                    isCompleted || isActive ? "text-primary-foreground" : "text-muted-foreground"
                  )}
                >
                  {isCompleted ? <Check className="h-5 w-5" /> : <span>{index + 1}</span>}
                </motion.div>
                <div className="mt-2 text-center" aria-hidden="true">
                  <p
                    className={cn(
                      "text-[10px] font-bold tracking-wider uppercase",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
