import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/AsyncStates";
import { toast } from "@/hooks/use-toast";
import { useWebhookEvents, reprocessarEvento, type WebhookEvent } from "@/hooks/useWebhookEvents";

const VARIANTE_STATUS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  processado: "secondary",
  erro: "destructive",
  ignorado: "outline",
  recebido: "outline",
};

export default function WebhookEventsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { eventos, total, pageSize, isLoading, isError, refetch } = useWebhookEvents(page);
  const [reprocessando, setReprocessando] = useState<string | null>(null);
  const totalPaginas = Math.max(1, Math.ceil(total / pageSize));

  const reprocessar = async (evento: WebhookEvent) => {
    setReprocessando(evento.id);
    try {
      await reprocessarEvento(evento.id);
      toast({
        title: t("webhookEvents.replay.sucesso.titulo"),
        description: t("webhookEvents.replay.sucesso.descricao"),
      });
      await refetch();
    } catch (err: unknown) {
      toast({
        title: t("webhookEvents.replay.erro.titulo"),
        description: err instanceof Error ? err.message : t("webhookEvents.replay.erro.descricao"),
        variant: "destructive",
      });
    } finally {
      setReprocessando(null);
    }
  };

  return (
    <AppLayout title={t("webhookEvents.titulo")} showBack>
      <PageTransition>
        <div className="space-y-4 p-4">
          <p className="text-sm text-muted-foreground">{t("webhookEvents.descricao")}</p>
          <Card>
            <CardContent className="p-4">
              {isError ? (
                <ErrorState message={t("webhookEvents.erro")} onRetry={() => refetch()} />
              ) : isLoading ? (
                <div className="space-y-3" role="status" aria-label={t("common.loading")}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : eventos.length === 0 ? (
                <EmptyState
                  title={t("webhookEvents.vazio.titulo")}
                  description={t("webhookEvents.vazio.descricao")}
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("webhookEvents.colunas.dataHora")}</TableHead>
                      <TableHead>{t("webhookEvents.colunas.origem")}</TableHead>
                      <TableHead>{t("webhookEvents.colunas.tipo")}</TableHead>
                      <TableHead>{t("webhookEvents.colunas.externalId")}</TableHead>
                      <TableHead>{t("webhookEvents.colunas.processado")}</TableHead>
                      <TableHead className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                        {t("webhookEvents.colunas.acoes")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eventos.map((evento: WebhookEvent) => (
                      <TableRow key={evento.id}>
                        <TableCell className="font-mono text-xs">
                          {format(new Date(evento.created_at), "dd/MM/yyyy HH:mm:ss", {
                            locale: ptBR,
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{evento.source}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{evento.event_type}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {evento.external_id ?? "—"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              VARIANTE_STATUS[evento.status ?? ""] ??
                              (evento.processed_at ? "secondary" : "outline")
                            }
                          >
                            {evento.status
                              ? t(`webhookEvents.status.${evento.status}`)
                              : evento.processed_at
                                ? t("webhookEvents.processado.sim")
                                : t("webhookEvents.processado.nao")}
                          </Badge>
                        </TableCell>
                        <TableCell className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                          {evento.status === "erro" && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={reprocessando === evento.id}
                              onClick={() => void reprocessar(evento)}
                            >
                              {reprocessando === evento.id
                                ? t("webhookEvents.replay.enviando")
                                : t("webhookEvents.replay.acao")}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {!isError && total > 0 && (
                <div className="flex flex-col items-center justify-between gap-2 border-t pt-3 sm:flex-row">
                  <p className="text-sm text-muted-foreground">
                    {t("webhookEvents.contagem", { total })}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      {t("common.previous")}
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      {t("webhookEvents.pagina", { page, total: totalPaginas })}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPaginas, p + 1))}
                      disabled={page >= totalPaginas}
                    >
                      {t("common.next")}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
