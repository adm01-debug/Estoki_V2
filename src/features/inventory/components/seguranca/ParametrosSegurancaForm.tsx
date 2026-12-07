import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ParametrosSegurancaSchema,
  type ParametrosSeguranca,
} from "../../services/estoqueSegurancaService";

interface Props {
  valor: ParametrosSeguranca;
  carregando: boolean;
  onAplicar: (params: ParametrosSeguranca) => void;
}

/** Fator de cobertura e lead time. Valida com o mesmo schema da edge antes de recalcular. */
export function ParametrosSegurancaForm({ valor, carregando, onAplicar }: Props) {
  const { t } = useTranslation();
  const [fator, setFator] = useState(String(valor.fator_seguranca));
  const [leadTime, setLeadTime] = useState(String(valor.lead_time_dias));
  const [invalido, setInvalido] = useState(false);

  const aoEnviar = (e: FormEvent) => {
    e.preventDefault();
    const r = ParametrosSegurancaSchema.safeParse({
      fator_seguranca: fator,
      lead_time_dias: leadTime,
    });
    const ok = r.success && fator.trim() !== "" && leadTime.trim() !== "";
    setInvalido(!ok);
    if (r.success && ok) onAplicar(r.data);
  };

  return (
    <form noValidate onSubmit={aoEnviar} className="flex flex-col gap-4 sm:flex-row sm:items-end">
      <div className="space-y-2">
        <Label htmlFor="fator-seguranca">{t("estoqueSeguranca.fatorLabel")}</Label>
        <Input
          id="fator-seguranca"
          type="number"
          inputMode="decimal"
          step="0.1"
          min={1}
          max={3}
          value={fator}
          onChange={(e) => setFator(e.target.value)}
          aria-invalid={invalido}
          className="w-full sm:w-36"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lead-time-dias">{t("estoqueSeguranca.leadTimeLabel")}</Label>
        <Input
          id="lead-time-dias"
          type="number"
          inputMode="numeric"
          step="1"
          min={0}
          max={365}
          value={leadTime}
          onChange={(e) => setLeadTime(e.target.value)}
          aria-invalid={invalido}
          className="w-full sm:w-36"
        />
      </div>
      <Button type="submit" disabled={carregando}>
        {t("estoqueSeguranca.recalcular")}
      </Button>
      {invalido && (
        <p role="alert" className="text-sm text-destructive">
          {t("estoqueSeguranca.parametrosInvalidos")}
        </p>
      )}
    </form>
  );
}
