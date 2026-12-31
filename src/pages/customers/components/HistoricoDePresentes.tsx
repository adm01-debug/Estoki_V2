import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Gift } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/common/AsyncStates";
import { presenteService } from "@/services/presenteService";

/**
 * E665: o historico do presente acompanha o cliente, nao o pedido. Mostra o que ele ja recebeu,
 * quando e em qual pedido — e o que impede o mesmo presente de se repetir.
 */
const ROTULO: Record<string, string> = {
  reservado: "Reservado",
  separado: "Separado no CD",
  enviado: "Entregue",
  cancelado: "Cancelado",
};

export function HistoricoDePresentes({ clienteId }: { clienteId: string }) {
  const { t } = useTranslation();
  const query = useQuery({
    queryKey: ["historico-presentes", clienteId],
    enabled: Boolean(clienteId),
    queryFn: () => presenteService.historicoDoCliente(clienteId),
  });

  const itens = query.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Gift className="h-4 w-4" />
          {t("presentes.recebidos")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {query.isLoading ? (
          <p className="text-sm text-muted-foreground">{t("presentes.carregando")}</p>
        ) : query.isError ? (
          <ErrorState
            message={(query.error as Error)?.message}
            onRetry={() => void query.refetch()}
          />
        ) : itens.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("presentes.vazio")}</p>
        ) : (
          <div className="divide-y">
            {itens.map((item) => (
              <div
                key={item.pedido_presente_id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
              >
                <span className="font-medium">{item.presente_nome}</span>
                <Badge variant={item.status === "enviado" ? "default" : "secondary"}>
                  {ROTULO[item.status] ?? item.status}
                </Badge>
                <span className="text-muted-foreground">
                  {item.order_codigo ?? "pedido"} ·{" "}
                  {new Date(item.created_at).toLocaleDateString("pt-BR")}
                </span>
                {item.foto_saida_url && (
                  <a
                    className="underline"
                    href={item.foto_saida_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    foto
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
