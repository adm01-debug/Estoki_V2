import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ModoExcecaoPicking = "cancelar" | "pular";

/** Mesmo minimo que a RPC `pular_item_picking` exige (length(trim(motivo)) >= 3). */
const MOTIVO_MINIMO = 3;

interface Props {
  modo: ModoExcecaoPicking | null;
  produtoNome?: string;
  carregando: boolean;
  onConfirmar: (modo: ModoExcecaoPicking, motivo: string) => void;
  onFechar: () => void;
}

/**
 * Cancelar a tarefa (motivo opcional) ou pular o item (motivo obrigatorio). A validacao final e a
 * da RPC; aqui so evita a ida ao servidor com motivo curto demais.
 */
export function ExcecaoPickingDialog({
  modo,
  produtoNome,
  carregando,
  onConfirmar,
  onFechar,
}: Props) {
  const { t } = useTranslation();
  const [motivo, setMotivo] = useState("");

  useEffect(() => {
    if (modo) setMotivo("");
  }, [modo]);

  if (!modo) return null;

  const obrigatorio = modo === "pular";
  const invalido = obrigatorio && motivo.trim().length < MOTIVO_MINIMO;

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && !carregando && onFechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(`fluxo.picking.excecao.${modo}.titulo`)}</DialogTitle>
          <DialogDescription>
            {t(`fluxo.picking.excecao.${modo}.descricao`, { produto: produtoNome ?? "" })}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="excecao-picking-motivo">
            {t(
              obrigatorio
                ? "fluxo.picking.excecao.motivoObrigatorio"
                : "fluxo.picking.excecao.motivoOpcional"
            )}
          </Label>
          <Textarea
            id="excecao-picking-motivo"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={500}
            rows={3}
          />
          {obrigatorio && motivo.length > 0 && invalido && (
            <p role="alert" className="text-sm text-destructive">
              {t("fluxo.picking.excecao.motivoCurto", { min: MOTIVO_MINIMO })}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onFechar} disabled={carregando}>
            {t("fluxo.picking.excecao.voltar")}
          </Button>
          <Button
            variant={modo === "cancelar" ? "destructive" : "default"}
            disabled={invalido || carregando}
            onClick={() => onConfirmar(modo, motivo)}
          >
            {carregando && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t(`fluxo.picking.excecao.${modo}.confirmar`)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
