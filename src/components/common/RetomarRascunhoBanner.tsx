import { useTranslation } from "react-i18next";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RetomarRascunhoBannerProps {
  /** ISO do momento em que o rascunho foi gravado. */
  salvoEm: string;
  onRetomar: () => void;
  onDescartar: () => void;
}

/**
 * Oferece retomar o preenchimento local (U-128) em vez de aplica-lo sem perguntar: o operador
 * pode ter aberto a tela para comecar um registro novo.
 */
export function RetomarRascunhoBanner({
  salvoEm,
  onRetomar,
  onDescartar,
}: RetomarRascunhoBannerProps) {
  const { t, i18n } = useTranslation();
  const quando = new Date(salvoEm);
  const quandoTexto = Number.isNaN(quando.getTime())
    ? ""
    : quando.toLocaleString(i18n.language, { dateStyle: "short", timeStyle: "short" });

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <History aria-hidden="true" className="mt-0.5 h-5 w-5 text-primary" />
        <div>
          <p className="text-sm font-semibold">{t("fluxo.rascunho.titulo")}</p>
          <p className="text-xs text-muted-foreground">
            {t("fluxo.rascunho.descricao", { quando: quandoTexto })}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={onRetomar}>
          {t("fluxo.rascunho.retomar")}
        </Button>
        <Button size="sm" variant="outline" onClick={onDescartar}>
          {t("fluxo.rascunho.comecarDeNovo")}
        </Button>
      </div>
    </div>
  );
}
