import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LIMITE_MAX, LIMITE_MIN } from "@/services/distribuicaoTarefasService";

interface DistribuirAutomaticoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pendentes sem operador na lista carregada (informativo; quem decide é a edge). */
  semOperador: number;
  distribuindo: boolean;
  /** Resolve `true` quando a distribuição deu certo (o diálogo fecha). */
  onDistribuir: (limite: number) => Promise<boolean>;
}

export function DistribuirAutomaticoDialog({
  open,
  onOpenChange,
  semOperador,
  distribuindo,
  onDistribuir,
}: DistribuirAutomaticoDialogProps) {
  const { t } = useTranslation();
  const [limite, setLimite] = useState("5");

  useEffect(() => {
    if (open) setLimite(String(Math.min(Math.max(semOperador, LIMITE_MIN), 5)));
  }, [open, semOperador]);

  const valor = Number(limite);
  const valido = Number.isInteger(valor) && LIMITE_MIN <= valor && LIMITE_MAX >= valor;

  const enviar = async () => {
    if (!valido || distribuindo) return;
    if (await onDistribuir(valor)) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("distribuicaoTarefas.distribuir.titulo")}</DialogTitle>
          <DialogDescription>{t("distribuicaoTarefas.distribuir.descricao")}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void enviar();
          }}
        >
          <div className="space-y-3 py-4">
            <p className="text-sm font-medium">
              {semOperador > 0
                ? t("distribuicaoTarefas.distribuir.resumo", { count: semOperador })
                : t("distribuicaoTarefas.distribuir.resumoZero")}
            </p>
            <div className="space-y-2">
              <Label htmlFor="distribuir-limite">
                {t("distribuicaoTarefas.distribuir.limite")}
              </Label>
              <Input
                id="distribuir-limite"
                type="number"
                inputMode="numeric"
                min={LIMITE_MIN}
                max={LIMITE_MAX}
                value={limite}
                onChange={(e) => setLimite(e.target.value)}
                aria-invalid={!valido}
              />
              <p className={valido ? "text-xs text-muted-foreground" : "text-xs text-destructive"}>
                {t("distribuicaoTarefas.distribuir.limiteAjuda", {
                  min: LIMITE_MIN,
                  max: LIMITE_MAX,
                })}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("distribuicaoTarefas.distribuir.cancelar")}
            </Button>
            <Button type="submit" disabled={!valido || semOperador === 0 || distribuindo}>
              {distribuindo && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("distribuicaoTarefas.distribuir.confirmar")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
