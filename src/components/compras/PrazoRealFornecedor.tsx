import { useTranslation } from "react-i18next";
import type { PrazoReal } from "@/lib/prazoReal";

interface PrazoRealFornecedorProps {
  prazo: PrazoReal | undefined;
  cadastradoDias: number;
}

/** Prazo que o fornecedor cumpre de verdade, ao lado do que está no cadastro. */
export function PrazoRealFornecedor({ prazo, cadastradoDias }: PrazoRealFornecedorProps) {
  const { t } = useTranslation();
  if (!prazo) {
    return <span className="text-muted-foreground">{t("compras.fornecedor.semMedicao")}</span>;
  }
  return (
    <div>
      <span className={prazo.mediaDias > cadastradoDias ? "font-medium text-destructive" : ""}>
        {t("compras.fornecedor.prazoMedido", {
          dias: prazo.mediaDias,
          variacao: prazo.variacaoDias,
        })}
      </span>
      <span className="block text-xs text-muted-foreground">
        {t("compras.fornecedor.comprasMedidas", { n: prazo.compras })}
      </span>
    </div>
  );
}
