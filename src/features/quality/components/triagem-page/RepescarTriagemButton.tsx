import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MAX_REPESCAGENS, podeRepescar, repescarTriagem } from "../../services/triagemConclusao";

interface RepescarTriagemButtonProps {
  item: {
    id: string;
    data_fim?: string | null;
    quantidade_reprovada?: number | null;
    repescagem?: number | null;
  };
  onAberta: (novaTriagemId: string) => void;
}

/** RB-100: abre a repescagem das pecas reprovadas (no maximo 4 por cadeia). */
export function RepescarTriagemButton({ item, onAberta }: RepescarTriagemButtonProps) {
  const { t } = useTranslation();
  const [abrindo, setAbrindo] = useState(false);
  if (!podeRepescar(item)) {
    // Sem isto o botão só some, e ninguém sabe que a peça reprovada passou a ser caso de Compras.
    const acabou =
      !!item.data_fim &&
      (item.quantidade_reprovada ?? 0) > 0 &&
      (item.repescagem ?? 0) >= MAX_REPESCAGENS;
    return acabou ? (
      <p className="mt-2 text-xs text-muted-foreground">
        {t("triagemConclusao.limiteRepescagens", { max: MAX_REPESCAGENS })}
      </p>
    ) : null;
  }

  const repescar = async (evento: React.MouseEvent) => {
    evento.stopPropagation();
    setAbrindo(true);
    try {
      const novaId = await repescarTriagem(item.id);
      toast.success(t("triagemConclusao.repescagemAberta"));
      onAberta(novaId);
    } catch (erro) {
      toast.error(t("triagemConclusao.repescagemFalhou"), {
        description: erro instanceof Error ? erro.message : undefined,
      });
    } finally {
      setAbrindo(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="mt-2 h-8 gap-2 rounded-xl text-[10px] font-bold uppercase"
      onClick={repescar}
      disabled={abrindo}
    >
      {abrindo ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />}
      {t("triagemConclusao.repescar", { n: (item.repescagem ?? 0) + 1, max: MAX_REPESCAGENS })}
    </Button>
  );
}
