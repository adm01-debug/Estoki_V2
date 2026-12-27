import { useId, useState } from "react";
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

interface Props {
  titulo: string;
  descricao: string;
  rotulo: string;
  acao: string;
  valorInicial?: string;
  enviando: boolean;
  onConfirmar: (valor: string) => void;
  onFechar: () => void;
}

/** Janela de um campo só: a nota que faltou, a posição do lote não lançado, o motivo do cancelamento. */
export function CampoUnicoDialog({
  titulo,
  descricao,
  rotulo,
  acao,
  valorInicial = "",
  enviando,
  onConfirmar,
  onFechar,
}: Props) {
  const { t } = useTranslation();
  const id = useId();
  const [valor, setValor] = useState(valorInicial);
  const limpo = valor.trim();

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descricao}</DialogDescription>
        </DialogHeader>
        <form
          id={`${id}-form`}
          className="space-y-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (limpo) onConfirmar(limpo);
          }}
        >
          <Label htmlFor={id}>{rotulo}</Label>
          <Input
            id={id}
            autoFocus
            maxLength={500}
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        </form>
        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={onFechar}>
            {t("chegada.voltar")}
          </Button>
          <Button type="submit" form={`${id}-form`} disabled={!limpo || enviando}>
            {acao}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
