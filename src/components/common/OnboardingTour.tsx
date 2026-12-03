import { useState, useEffect, useCallback, useRef, memo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, ChevronLeft, ChevronRight, Rocket } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Progress } from "@/components/ui/progress";
import { FocusTrap } from "@/components/a11y/FocusTrap";
import { tourSteps } from "@/components/common/onboardingTourSteps";

export const OnboardingTour = memo(function OnboardingTour() {
  const [tourCompleted, setTourCompleted] = useLocalStorage("wms-tour-completed", false);
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const proximoRef = useRef<HTMLButtonElement>(null);
  const focoAnteriorRef = useRef<HTMLElement | null>(null);

  const currentStep = tourSteps[step];
  // U-118: o passo seguinte troca de rota — avise antes de clicar.
  const proximaRota = step < tourSteps.length - 1 ? tourSteps[step + 1].route : undefined;
  const progress = ((step + 1) / tourSteps.length) * 100;

  // Reset step when reopening
  useEffect(() => {
    if (isOpen) setStep(0);
  }, [isOpen]);

  const next = useCallback(() => {
    if (step < tourSteps.length - 1) {
      const nextStep = tourSteps[step + 1];
      if (nextStep.route && location.pathname !== nextStep.route) {
        navigate(nextStep.route, { replace: true });
      }
      setStep((s) => s + 1);
    } else {
      setTourCompleted(true);
      setIsOpen(false);
    }
  }, [step, location.pathname, navigate, setTourCompleted]);

  const prev = useCallback(() => {
    if (step > 0) {
      const prevStep = tourSteps[step - 1];
      if (prevStep.route && location.pathname !== prevStep.route) {
        navigate(prevStep.route, { replace: true });
      }
      setStep((s) => s - 1);
    }
  }, [step, location.pathname, navigate]);

  const close = useCallback(() => {
    setTourCompleted(true);
    setIsOpen(false);
  }, [setTourCompleted]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, close, next, prev]);

  const abrir = useCallback(() => {
    focoAnteriorRef.current = document.activeElement as HTMLElement | null;
    setIsOpen(true);
  }, []);

  // U-117: foco inicial no botao de avancar e devolucao do foco ao fechar.
  // Este efeito e do componente pai, portanto roda depois do FocusTrap (filho),
  // que foca o primeiro focavel (o X de fechar) — aqui corrigimos para "Proximo".
  useEffect(() => {
    if (!isOpen) return;
    proximoRef.current?.focus();
    return () => focoAnteriorRef.current?.focus?.();
  }, [isOpen]);

  if (!isOpen && !tourCompleted) {
    return (
      <div className="fixed right-4 bottom-20 z-50 md:bottom-4">
        <Button onClick={abrir} className="animate-pulse gap-2 shadow-lg">
          <Rocket className="h-4 w-4" aria-hidden="true" /> Fazer Tour
        </Button>
      </div>
    );
  }

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-60 bg-black/40" onClick={close} aria-hidden="true" />
      <div className="pointer-events-none fixed inset-0 z-61 flex items-center justify-center p-4">
        <FocusTrap className="pointer-events-auto w-full max-w-sm">
          <Card
            role="dialog"
            aria-modal="true"
            aria-labelledby="onboarding-tour-titulo"
            className="w-full border-primary/20 shadow-2xl"
          >
            <CardContent className="p-5">
              <div className="mb-1 flex items-start justify-between">
                <h4 id="onboarding-tour-titulo" className="text-base font-bold text-foreground">
                  {currentStep.title}
                </h4>
                <Button
                  aria-label="Fechar tour"
                  variant="ghost"
                  size="icon"
                  className="-mt-1 -mr-1 h-7 w-7"
                  onClick={close}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                {currentStep.content}
              </p>

              <Progress value={progress} className="mb-3 h-1" />

              {proximaRota && (
                <p className="mb-3 text-xs text-muted-foreground">
                  {t("experiencia.tour.abrira", { rota: proximaRota })}
                </p>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {step + 1} / {tourSteps.length}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={prev} disabled={step === 0}>
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button ref={proximoRef} size="sm" onClick={next}>
                    {step === tourSteps.length - 1 ? (
                      "Concluir"
                    ) : (
                      <>
                        Próximo <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </FocusTrap>
      </div>
    </>
  );
});
