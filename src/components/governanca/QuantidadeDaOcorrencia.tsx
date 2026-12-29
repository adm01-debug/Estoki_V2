import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  lerDevolvida,
  lerQuantidade,
  QUANTIDADE_VAZIA,
  type QuantidadeInformada,
} from "@/services/quantidadeDaOcorrencia";

interface CamposProps {
  valor: QuantidadeInformada;
  onChange: (valor: QuantidadeInformada) => void;
}

/** Pecas da ocorrencia. Quem nao sabe diz por que: o saldo do fornecedor espera ate alguem informar. */
export function CamposDaQuantidade({ valor, onChange }: CamposProps) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="space-y-2">
      {valor.desconhecida ? (
        <>
          <Label htmlFor={`${id}-motivo`}>{t("ocorrencia.motivo")}</Label>
          <Input
            id={`${id}-motivo`}
            aria-label={t("ocorrencia.motivo")}
            value={valor.motivo}
            maxLength={200}
            onChange={(e) => onChange({ ...valor, motivo: e.target.value })}
          />
        </>
      ) : (
        <>
          <Label htmlFor={`${id}-quantidade`}>{t("ocorrencia.quantidade")}</Label>
          <Input
            id={`${id}-quantidade`}
            aria-label={t("ocorrencia.quantidade")}
            type="number"
            min={1}
            step={1}
            value={valor.quantidade}
            onChange={(e) => onChange({ ...valor, quantidade: e.target.value })}
          />
        </>
      )}
      <div className="flex items-center gap-2">
        <Checkbox
          id={`${id}-desconhecida`}
          checked={valor.desconhecida}
          onCheckedChange={(marcado) => onChange({ ...valor, desconhecida: marcado === true })}
        />
        <Label htmlFor={`${id}-desconhecida`} className="font-normal">
          {t("ocorrencia.naoSei")}
        </Label>
      </div>
    </div>
  );
}

interface DialogProps {
  ocorrencia: {
    codigo: string;
    tipo: string;
    quantidade: number | null;
    quantidade_devolvida?: number | null;
    quantidade_desconhecida_motivo?: string | null;
  };
  reabrir: boolean;
  enviando: boolean;
  onFechar: () => void;
  onConfirmar: (dados: {
    quantidade: number | null;
    quantidade_desconhecida_motivo: string | null;
    quantidade_devolvida: number | null;
  }) => void;
}

/** Informar ou corrigir a quantidade, e reabrir: a reabertura leva a quantidade de agora. */
export function QuantidadeDaOcorrenciaDialog({
  ocorrencia,
  reabrir,
  enviando,
  onFechar,
  onConfirmar,
}: DialogProps) {
  const { t } = useTranslation();
  const idDevolvida = useId();
  const [valor, setValor] = useState<QuantidadeInformada>({
    quantidade: ocorrencia.quantidade?.toString() ?? "",
    desconhecida: false,
    motivo: ocorrencia.quantidade_desconhecida_motivo ?? "",
  });
  const [devolvida, setDevolvida] = useState(ocorrencia.quantidade_devolvida?.toString() ?? "");
  const lida = lerQuantidade(valor);
  const pecasDevolvidas = lerDevolvida(devolvida, lida?.quantidade);
  const podeEnviar = lida !== null && pecasDevolvidas !== undefined && !enviando;

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>
            {t(reabrir ? "ocorrencia.reabrirTitulo" : "ocorrencia.informarTitulo", {
              codigo: ocorrencia.codigo,
            })}
          </DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!podeEnviar) return;
            onConfirmar({ ...lida, quantidade_devolvida: pecasDevolvidas });
          }}
        >
          <CamposDaQuantidade valor={valor} onChange={setValor} />
          {ocorrencia.tipo === "avaria" && (
            <div className="space-y-2">
              <Label htmlFor={idDevolvida}>{t("ocorrencia.devolvidas")}</Label>
              <Input
                id={idDevolvida}
                aria-label={t("ocorrencia.devolvidas")}
                type="number"
                min={0}
                step={1}
                value={devolvida}
                onChange={(e) => setDevolvida(e.target.value)}
              />
            </div>
          )}
          <Button type="submit" className="w-full" disabled={!podeEnviar}>
            {t(reabrir ? "ocorrencia.reabrir" : "ocorrencia.salvar")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
