import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { batchService, type LoteMovimento } from "@/services/batchService";

const TIPOS_CONHECIDOS = new Set([
  "entrada",
  "saida",
  "entrada_estoque",
  "saida_estoque",
  "transfer",
  "consume",
  "ajuste",
  "devolucao",
  "perda",
]);

const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export interface TrilhaLoteDialogProps {
  lote: { id: string; numero_lote: string } | null;
  onOpenChange: (aberto: boolean) => void;
}

export function TrilhaLoteDialog({ lote, onOpenChange }: TrilhaLoteDialogProps) {
  const { t } = useTranslation();
  const aberto = lote !== null;

  const trilha = useQuery({
    queryKey: ["lote-trilha", lote?.id, lote?.numero_lote],
    queryFn: () => batchService.getTrilha(lote!.numero_lote, lote!.id),
    enabled: aberto,
  });

  const rotulo = (m: LoteMovimento) =>
    TIPOS_CONHECIDOS.has(m.tipo) ? t(`lotes.trilha.tipo.${m.tipo}`) : m.tipo;

  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("lotes.trilha.titulo")} {lote?.numero_lote}
          </DialogTitle>
          <DialogDescription>{t("lotes.trilha.descricao")}</DialogDescription>
        </DialogHeader>

        {trilha.isPending ? (
          <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("lotes.trilha.carregando")}
          </div>
        ) : trilha.isError ? (
          <p role="alert" className="py-6 text-sm text-destructive">
            {t("lotes.trilha.erro", { mensagem: (trilha.error as Error).message })}
          </p>
        ) : (trilha.data?.length ?? 0) === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">{t("lotes.trilha.vazia")}</p>
        ) : (
          <ul className="max-h-80 space-y-2 overflow-y-auto" data-testid="trilha-lote-lista">
            {trilha.data!.map((m) => (
              <li key={m.id} className="rounded-md border px-3 py-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{rotulo(m)}</span>
                  <span className="text-xs text-muted-foreground">
                    {m.criadoEm ? dataHora.format(new Date(m.criadoEm)) : "-"}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap gap-3 text-xs text-muted-foreground">
                  {m.quantidade !== null && (
                    <span>{t("lotes.trilha.quantidade", { count: m.quantidade })}</span>
                  )}
                  {m.destino && <span>{m.destino}</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
