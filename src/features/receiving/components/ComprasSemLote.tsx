import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReprocessarEntrada } from "@/hooks/useMalhaEventos";
import { useToast } from "@/hooks/use-toast";
import { useComprasSemLote } from "../hooks/useComprasSemLote";

interface Props {
  /** Supervisor ou administrador. */
  podeVer: boolean;
  /** Só administrador: é quem opera a fila de eventos. */
  podeTentar: boolean;
}

/** Compra que chegou do Supply e não virou lote: sem isto, a mercadoria chega sem ninguém esperar. */
export function ComprasSemLote({ podeVer, podeTentar }: Props) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: compras = [], isError } = useComprasSemLote(podeVer);
  const reprocessar = useReprocessarEntrada();

  if (isError) {
    return (
      <p role="alert" className="text-sm text-muted-foreground">
        {t("vaiChegar.erroCompras")}
      </p>
    );
  }
  if (compras.length === 0) return null;

  const aindaNao = () => toast({ title: t("vaiChegar.aindaNao"), variant: "destructive" });
  const tentar = (eventoId: string) =>
    reprocessar.mutate(eventoId, {
      onSuccess: ({ processado }) => {
        queryClient.invalidateQueries({ queryKey: ["recebimentos"] });
        if (processado) toast({ title: t("vaiChegar.virouLote") });
        else aindaNao();
      },
      onError: aindaNao,
    });

  return (
    <section
      role="alert"
      className="space-y-3 rounded-2xl border border-warning/40 bg-warning/10 p-4"
    >
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <AlertTriangle aria-hidden="true" className="h-4 w-4 text-warning" />
        {t("vaiChegar.comprasSemLote", { count: compras.length })}
      </h3>
      <p className="text-sm">{t("vaiChegar.comprasSemLoteOrientacao")}</p>
      <ul className="space-y-2">
        {compras.map((compra) => (
          <li
            key={compra.evento_id}
            className="flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-2 text-sm"
          >
            <div className="min-w-0">
              <p className="font-medium">
                {compra.numero ?? t("vaiChegar.semNumero")}
                {compra.fornecedor && ` · ${compra.fornecedor}`}
              </p>
              <p className="text-muted-foreground">
                {compra.motivo ?? t("vaiChegar.motivoDesconhecido")}
              </p>
            </div>
            {podeTentar && (
              <Button
                size="sm"
                variant="outline"
                disabled={reprocessar.isPending}
                onClick={() => tentar(compra.evento_id)}
              >
                {t("vaiChegar.tentarDeNovo")}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
