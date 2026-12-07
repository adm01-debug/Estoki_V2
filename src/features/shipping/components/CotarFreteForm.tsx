import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CotacaoFormSchema,
  cotacaoFreteService,
  type ResultadoCotacao,
} from "../services/cotacaoFreteService";
import { CotacaoResultado } from "./CotacaoResultado";

const CAMPOS = ["origin_zip", "destination_zip", "weight", "length", "width", "height"] as const;
type Campo = (typeof CAMPOS)[number];
const VAZIO: Record<Campo, string> = {
  origin_zip: "",
  destination_zip: "",
  weight: "",
  length: "20",
  width: "20",
  height: "20",
};

export function CotarFreteForm() {
  const { t } = useTranslation();
  const [valores, setValores] = useState(VAZIO);
  const [invalido, setInvalido] = useState(false);
  const [resultado, setResultado] = useState<ResultadoCotacao | null>(null);

  const cotar = useMutation({
    mutationFn: cotacaoFreteService.cotar,
    onSuccess: setResultado,
    onError: (e: Error) => toast.error(t("fluxo.cotacaoFrete.erro", { mensagem: e.message })),
  });

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const num = (c: Campo) => Number(valores[c].replace(",", "."));
    const parsed = CotacaoFormSchema.safeParse({
      origin_zip: valores.origin_zip,
      destination_zip: valores.destination_zip,
      weight: num("weight"),
      length: num("length"),
      width: num("width"),
      height: num("height"),
    });
    setInvalido(!parsed.success);
    if (parsed.success) {
      setResultado(null);
      cotar.mutate(parsed.data);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <p className="text-sm text-muted-foreground">{t("fluxo.cotacaoFrete.descricao")}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {CAMPOS.map((c) => (
          <div key={c} className="space-y-1">
            <Label htmlFor={`cotar-${c}`}>{t(`fluxo.cotacaoFrete.campo.${c}`)}</Label>
            <Input
              id={`cotar-${c}`}
              value={valores[c]}
              inputMode={c.endsWith("zip") ? "numeric" : "decimal"}
              onChange={(e) => setValores({ ...valores, [c]: e.target.value })}
            />
          </div>
        ))}
      </div>
      {invalido && (
        <p role="alert" className="text-sm text-destructive">
          {t("fluxo.cotacaoFrete.invalido")}
        </p>
      )}
      <Button type="submit" disabled={cotar.isPending}>
        {cotar.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t("fluxo.cotacaoFrete.cotar")}
      </Button>
      {resultado && <CotacaoResultado resultado={resultado} />}
    </form>
  );
}
