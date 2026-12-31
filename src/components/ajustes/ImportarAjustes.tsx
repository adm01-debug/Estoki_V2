import { useTranslation } from "react-i18next";
import { Upload } from "lucide-react";
import { DataImporter } from "@/components/DataImporter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  ajustePlanilhaSchema,
  pedirAjustes,
  type AjustePlanilha,
} from "@/lib/importacao/ajustesPorPlanilha";

const MODELO = {
  arquivo: "ajustes_estoque",
  colunas: ["sku", "posicao", "lote", "quantidade", "motivo", "observacoes"],
  exemplo: { sku: "SKU-001", posicao: "A-01-01", quantidade: 120, motivo: "correcao" },
};

/** Contagem em planilha: cada linha vira um pedido de ajuste pendente de aprovação. */
export function ImportarAjustes({ onImportado }: { onImportado: () => void }) {
  const { t } = useTranslation();
  const { user } = useAuth();

  const importar = async (linhas: AjustePlanilha[], numeros: number[]) => {
    if (!user) throw new Error(t("importador.semSessao"));
    const { criados, semMudanca, erros } = await pedirAjustes(linhas, numeros, user.id, t);
    onImportado();
    return {
      mensagem: t("importador.ajuste.resumo", { criados, semMudanca, recusados: erros.length }),
      erros,
    };
  };

  return (
    <DataImporter
      schema={ajustePlanilhaSchema}
      onImport={importar}
      entityName={t("importador.ajuste.nome")}
      modelo={MODELO}
      trigger={
        <Button variant="outline" className="w-full gap-2 md:w-auto">
          <Upload className="h-4 w-4" /> {t("importador.ajuste.botao")}
        </Button>
      }
    />
  );
}
