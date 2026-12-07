import { useMemo, useState } from "react";
import { Info, Receipt } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/AsyncStates";
import { useDebounce } from "@/hooks/useDebounce";
import { usePagamentos } from "@/hooks/usePagamentos";
import { LIMITE_PAGAMENTOS, type Pagamento } from "@/services/pagamentosService";
import { CobrancaDetalheDialog } from "./cobrancas/CobrancaDetalheDialog";
import { CobrancasFiltros, TODOS, type EstadoFiltrosCobrancas } from "./cobrancas/CobrancasFiltros";
import { CobrancasTabela } from "./cobrancas/CobrancasTabela";

const FILTROS_INICIAIS: EstadoFiltrosCobrancas = {
  busca: "",
  status: TODOS,
  metodo: TODOS,
  origem: TODOS,
};

export default function CobrancasPage() {
  const { t } = useTranslation();
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS);
  const [selecionada, setSelecionada] = useState<Pagamento | null>(null);
  const busca = useDebounce(filtros.busca.trim(), 400);

  const consulta = useMemo(
    () => ({
      busca: busca || undefined,
      status: filtros.status === TODOS ? undefined : filtros.status,
      metodo: filtros.metodo === TODOS ? undefined : filtros.metodo,
      origem: filtros.origem === TODOS ? undefined : filtros.origem,
    }),
    [busca, filtros.status, filtros.metodo, filtros.origem]
  );
  const { data, isLoading, isError, refetch } = usePagamentos(consulta);
  const pagamentos = data ?? [];
  const filtrando = Object.values(consulta).some(Boolean);

  return (
    <AppLayout title={t("cobrancas.titulo")} showBack>
      <PageTransition>
        <div className="space-y-6 p-4">
          <p className="text-sm text-muted-foreground">{t("cobrancas.descricao")}</p>

          <Alert>
            <Info className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{t("cobrancas.aviso.titulo")}</AlertTitle>
            <AlertDescription>{t("cobrancas.aviso.texto")}</AlertDescription>
          </Alert>

          <Card>
            <CardContent className="p-4">
              <CobrancasFiltros valor={filtros} onChange={setFiltros} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              {isError ? (
                <ErrorState message={t("cobrancas.erro")} onRetry={() => refetch()} />
              ) : isLoading ? (
                <div className="space-y-3" role="status" aria-label={t("common.loading")}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : pagamentos.length === 0 ? (
                <EmptyState
                  icon={<Receipt className="h-10 w-10 text-muted-foreground" />}
                  title={t(filtrando ? "cobrancas.vazioFiltro.titulo" : "cobrancas.vazio.titulo")}
                  description={t(
                    filtrando ? "cobrancas.vazioFiltro.descricao" : "cobrancas.vazio.descricao"
                  )}
                />
              ) : (
                <div className="space-y-3">
                  <CobrancasTabela pagamentos={pagamentos} onDetalhes={setSelecionada} />
                  {pagamentos.length >= LIMITE_PAGAMENTOS && (
                    <p className="text-xs text-muted-foreground">
                      {t("cobrancas.limite", { count: LIMITE_PAGAMENTOS })}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>
      <CobrancaDetalheDialog pagamento={selecionada} onFechar={() => setSelecionada(null)} />
    </AppLayout>
  );
}
