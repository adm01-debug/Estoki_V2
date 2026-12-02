import { useTranslation } from "react-i18next";
import { ArrowRight, List } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProximoItemFilaProps {
  /** Rotulo do proximo item (SKU, lote, posicao). Ausente = fila vazia. */
  descricaoProximo?: string | null;
  onProximo: () => void;
  onVoltarLista: () => void;
  className?: string;
}

/**
 * Encerramento de fluxo longo: "Proximo item da fila" como acao principal e "Voltar para a lista"
 * como secundaria (U-137/U-138). Antes, concluir um registro jogava o operador de volta na lista
 * e ele tinha de reencontrar o proximo item sozinho.
 */
export function ProximoItemFila({
  descricaoProximo,
  onProximo,
  onVoltarLista,
  className,
}: ProximoItemFilaProps) {
  const { t } = useTranslation();

  return (
    <div className={className}>
      {descricaoProximo ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button className="flex-1" onClick={onProximo}>
            {t("fluxo.fila.proximo", { item: descricaoProximo })}
            <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={onVoltarLista}>
            <List aria-hidden="true" className="mr-2 h-4 w-4" />
            {t("fluxo.fila.voltarLista")}
          </Button>
        </div>
      ) : (
        <div className="space-y-2 text-center">
          <p className="text-sm text-muted-foreground">{t("fluxo.fila.vazia")}</p>
          <Button variant="outline" onClick={onVoltarLista}>
            <List aria-hidden="true" className="mr-2 h-4 w-4" />
            {t("fluxo.fila.voltarLista")}
          </Button>
        </div>
      )}
    </div>
  );
}
