import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { NotaRepetida } from "../hooks/useRegistrarChegada";

interface Props {
  repetida: NotaRepetida;
  compra: { lote: string; fornecedor: string | null; nota: string; quantidade: number | null };
  podeResponder: boolean;
  enviando: boolean;
  /** `true`: é a mesma mercadoria. `false`: é outra parte da nota, ou outra nota de mesmo número. */
  onResponder: (mesmaMercadoria: boolean) => void;
}

/** O lote que a nota já tem e o desta compra lado a lado, para o supervisor responder. */
export function CompararNotas({ repetida, compra, podeResponder, enviando, onResponder }: Props) {
  const { t } = useTranslation();
  const linhas = [
    ["chegada.colunaLote", repetida.lote, compra.lote],
    ["chegada.colunaFornecedor", repetida.fornecedor || "—", compra.fornecedor || "—"],
    ["chegada.colunaNota", repetida.nota, compra.nota || "—"],
    ["chegada.colunaPecas", repetida.quantidade, compra.quantidade ?? "—"],
  ] as const;
  // O banco recusa: a compra não pode levar mais peças do que a nota importada traz.
  const passaDaNota = repetida.importado && (compra.quantidade ?? 0) > repetida.quantidade;
  const orientacao = !podeResponder
    ? "chegada.chameSupervisor"
    : passaDaNota
      ? "chegada.passaDaNota"
      : repetida.importado
        ? "chegada.compareNotas"
        : repetida.ja_contado
          ? "chegada.jaContado"
          : "chegada.jaEntrou";

  return (
    <div role="alert" className="space-y-3 rounded-lg border border-warning/40 bg-warning/10 p-3">
      <p className="text-sm font-medium">
        {t(compra.nota ? "chegada.notaRepetida" : "chegada.notaImportadaAntes", {
          nota: repetida.nota,
        })}
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            <td />
            <th scope="col">{t("chegada.colunaExistente")}</th>
            <th scope="col">{t("chegada.colunaCompra")}</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map(([rotulo, daExistente, daCompra]) => (
            <tr key={rotulo} className="border-t border-border/40 align-top">
              <th scope="row" className="py-1 pr-2 text-left font-normal text-muted-foreground">
                {t(rotulo)}
              </th>
              <td className="py-1 pr-2">{daExistente}</td>
              <td className="py-1">{daCompra}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm">{t(orientacao)}</p>
      {repetida.contadas && (
        <p className="text-sm">{t("chegada.notasContadas", { notas: repetida.contadas })}</p>
      )}
      {podeResponder && (
        <div className="flex flex-wrap gap-2">
          {repetida.importado && !passaDaNota && (
            <Button type="button" size="sm" disabled={enviando} onClick={() => onResponder(true)}>
              {t("chegada.mesmaMercadoria")}
            </Button>
          )}
          {!repetida.importado && repetida.ja_contado && (
            <Button type="button" size="sm" disabled={enviando} onClick={() => onResponder(true)}>
              {t("chegada.jaEntrouPelaNota")}
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={enviando}
            onClick={() => onResponder(false)}
          >
            {t("chegada.outraParte")}
          </Button>
        </div>
      )}
    </div>
  );
}
