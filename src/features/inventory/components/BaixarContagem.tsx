import { useTranslation } from "react-i18next";
import { ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { PosicaoEstoque } from "@/types/inventory";
import { linhasDeContagem } from "../lib/planilhaContagem";

/** Contagem em lote: a planilha preenchida volta por "Importar planilha", em Ajustes. */
export function BaixarContagem({ posicoes }: { posicoes: PosicaoEstoque[] }) {
  const { t } = useTranslation();

  const baixar = async () => {
    const linhas = linhasDeContagem(posicoes);
    if (linhas.length === 0) {
      toast.warning(t("estoqueContagem.vazia"));
      return;
    }
    try {
      const { downloadExcel } = await import("@/lib/excelImporter");
      await downloadExcel(linhas, `contagem_${new Date().toISOString().slice(0, 10)}`);
      toast.success(t("estoqueContagem.pronta", { n: linhas.length }), {
        description: t("estoqueContagem.proximoPasso"),
      });
    } catch {
      toast.error(t("estoqueContagem.erro"));
    }
  };

  return (
    <Button
      size="sm"
      variant="outline"
      className="h-8 rounded-lg bg-background text-[10px] font-bold uppercase"
      onClick={() => void baixar()}
    >
      <ClipboardList className="mr-1.5 h-3 w-3" />
      {t("estoqueContagem.botao")}
    </Button>
  );
}
