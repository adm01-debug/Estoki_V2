import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HORAS_MAX, HORAS_MIN } from "@/services/pedidosParadosService";

interface Props {
  id: string;
  valor: string;
  onChange: (valor: string) => void;
  disabled?: boolean;
}

/** Campo do limite de horas do alerta de pedidos parados (1..720). */
export function HorasLimiteInput({ id, valor, onChange, disabled }: Props) {
  const { t } = useTranslation();
  return (
    <div className="mb-3 flex items-center gap-2">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {t("alerts.pedidosParadosHoras")}
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={HORAS_MIN}
        max={HORAS_MAX}
        step={1}
        value={valor}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-24"
      />
    </div>
  );
}
