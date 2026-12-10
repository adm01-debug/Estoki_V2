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
import { useWebhookEvents, type WebhookEvent } from "@/hooks/useWebhookEvents";

export default function WebhookEventsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { eventos, total, pageSize, isLoading, isError, refetch } = useWebhookEvents(page);
  const totalPaginas = Math.max(1, Math.ceil(total / pageSize));

  return (
    <AppLayout title={t("admin.webhookEvents.titulo", "Eventos de webhook")} showBack>
      <PageTransition>
        <div className="space-y-4 p-4">
          <p className="text-sm text-muted-foreground">
            {t(
              "admin.webhookEvents.descricao",
              "Histórico de eventos recebidos pelos webhooks (carrier-webhooks, webhook-handler). Deduplicado por origem + identificador externo."
            )}
          </p>
          <Card>
            <CardContent className="p-4">
              {isError ? (
                <ErrorState
                  message={t("admin.webhookEvents.erro", "Não foi possível carregar os eventos.")}
                  onRetry={() => refetch()}
                />
              ) : isLoading ? (
                <div className="space-y-3" role="status" aria-label={t("common.loading")}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : eventos.length === 0 ? (
                <EmptyState
                  title={t("admin.webhookEvents.vazio", "Nenhum evento de webhook ainda.")}
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("admin.webhookEvents.coluna.dataHora", "Data/Hora")}</TableHead>
                      <TableHead>{t("admin.webhookEvents.coluna.origem", "Origem")}</TableHead>
                      <TableHead>{t("admin.webhookEvents.coluna.tipo", "Tipo")}</TableHead>
                      <TableHead>
                        {t("admin.webhookEvents.coluna.externalId", "ID externo")}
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
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {!isError && total > 0 && (
                <div className="flex flex-col items-center justify-between gap-2 border-t pt-3 sm:flex-row">
                  <p className="text-sm text-muted-foreground">
                    {t("admin.webhookEvents.contagem", "{{total}} eventos", { total })}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      {t("common.previous", "Anterior")}
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      {t("admin.webhookEvents.pagina", "Página {{page}} de {{total}}", {
                        page,
                        total: totalPaginas,
                      })}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPaginas, p + 1))}
                      disabled={page >= totalPaginas}
                    >
                      {t("common.next", "Próxima")}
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
