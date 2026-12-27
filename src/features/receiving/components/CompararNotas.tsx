import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { NotaImportada } from "../hooks/useRegistrarChegada";

interface Props {
  importada: NotaImportada;
  compra: { lote: string; fornecedor: string | null; nota: string; quantidade: number | null };
  podeConfirmar: boolean;
  enviando: boolean;
  onConfirmar: () => void;
}

/** A nota importada e a compra lado a lado, para o supervisor decidir se é a mesma mercadoria. */
export function CompararNotas({ importada, compra, podeConfirmar, enviando, onConfirmar }: Props) {
  const { t } = useTranslation();
  const linhas = [
    ["chegada.colunaLote", importada.lote, compra.lote],
    ["chegada.colunaFornecedor", importada.fornecedor || "—", compra.fornecedor || "—"],
    ["chegada.colunaNota", importada.nota, compra.nota],
    ["chegada.colunaPecas", importada.quantidade, compra.quantidade ?? "—"],
  ] as const;
  // O banco recusa: a compra não pode levar mais peças do que a nota traz.
  const passaDaNota = (compra.quantidade ?? 0) > importada.quantidade;

  return (
    <div role="alert" className="space-y-3 rounded-lg border border-warning/40 bg-warning/10 p-3">
      <p className="text-sm font-medium">{t("chegada.notaRepetida", { nota: importada.nota })}</p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            <td />
            <th scope="col">{t("chegada.colunaImportada")}</th>
            <th scope="col">{t("chegada.colunaCompra")}</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map(([rotulo, daImportada, daCompra]) => (
            <tr key={rotulo} className="border-t border-border/40 align-top">
              <th scope="row" className="py-1 pr-2 text-left font-normal text-muted-foreground">
                {t(rotulo)}
              </th>
              <td className="py-1 pr-2">{daImportada}</td>
              <td className="py-1">{daCompra}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm">
        {t(
          passaDaNota
            ? "chegada.passaDaNota"
            : podeConfirmar
              ? "chegada.compareNotas"
              : "chegada.chameSupervisor"
        )}
      </p>
      {podeConfirmar && !passaDaNota && (
        <Button type="button" size="sm" disabled={enviando} onClick={onConfirmar}>
          {t("chegada.mesmaMercadoria")}
        </Button>
      )}
    </div>
  );
}
