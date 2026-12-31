import { useTranslation } from "react-i18next";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface ContagemCegaProps {
  ligada: boolean;
  onChange: (ligada: boolean) => void;
}

/** Esconde o saldo do sistema enquanto se conta, para o número anotado ser o da prateleira. */
export function ContagemCega({ ligada, onChange }: ContagemCegaProps) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2">
      <Switch id="contagem-cega" checked={ligada} onCheckedChange={onChange} />
      <Label htmlFor="contagem-cega" className="text-xs font-normal text-muted-foreground">
        {t("inventarioCiclico.contagemCega")}
      </Label>
    </div>
  );
}
