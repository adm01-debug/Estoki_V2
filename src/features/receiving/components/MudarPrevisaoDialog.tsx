import { useState } from "react";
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
import { usePrevisaoChegada } from "../hooks/usePrevisaoChegada";

interface Props {
  loteId: string;
  numeroLote: string;
  previsaoAtual: string | null;
  onFechar: () => void;
}

/** E711: muda a data prevista de chegada. O motivo é obrigatório e fica no histórico do lote. */
export function MudarPrevisaoDialog({ loteId, numeroLote, previsaoAtual, onFechar }: Props) {
  const { t } = useTranslation();
  const { mutate, isPending } = usePrevisaoChegada();
  const [previsao, setPrevisao] = useState(previsaoAtual ?? "");
  const [motivo, setMotivo] = useState("");
  const pronto = !!previsao && motivo.trim().length > 0;

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("vaiChegar.mudarPrevisao")}</DialogTitle>
          <DialogDescription>
            {t("vaiChegar.mudarPrevisaoDescricao", { lote: numeroLote })}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (pronto)
              mutate({ loteId, previsao, motivo: motivo.trim() }, { onSuccess: onFechar });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="nova-previsao">{t("vaiChegar.novaData")}</Label>
            <Input
              id="nova-previsao"
              type="date"
              autoFocus
              value={previsao}
              onChange={(e) => setPrevisao(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="motivo-previsao">{t("vaiChegar.motivoPrevisao")}</Label>
            <Input
              id="motivo-previsao"
              maxLength={500}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder={t("vaiChegar.motivoPrevisaoExemplo")}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={onFechar}>
              {t("vaiChegar.cancelarPrevisao")}
            </Button>
            <Button type="submit" disabled={!pronto || isPending}>
              {t("vaiChegar.salvarPrevisao")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
