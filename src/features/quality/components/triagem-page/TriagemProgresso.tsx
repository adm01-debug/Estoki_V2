import { useTranslation } from "react-i18next";
import { Progress } from "@/components/ui/progress";

interface TriagemProgressoProps {
  aprovada?: number | null;
  recebida?: number | null;
}

/** Quanto do volume foi aprovado. Antes de a triagem gravar as quantidades, não aparece. */
export function TriagemProgresso({ aprovada, recebida }: TriagemProgressoProps) {
  const { t } = useTranslation();
  if (aprovada == null || !recebida) return null;
  const rotulo = t("triagemConclusao.aprovadasDoTotal", { aprovada, recebida });

  return (
    <div className="mt-2 max-w-56 space-y-1">
      <Progress
        value={Math.min(100, (aprovada / recebida) * 100)}
        className="h-1.5"
        aria-label={rotulo}
      />
      <p className="text-xs text-muted-foreground">{rotulo}</p>
    </div>
  );
}
