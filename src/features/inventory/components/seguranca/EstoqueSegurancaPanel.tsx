import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { AlertTriangle, PackageCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState, ErrorState } from "@/components/common/AsyncStates";
import { mensagemParaUsuario } from "@/lib/edge/invoke";
import { useEstoqueSeguranca } from "../../hooks/useEstoqueSeguranca";
import { useRegrasPontoPedido } from "../../hooks/useRegrasPontoPedido";
import {
  PARAMETROS_PADRAO,
  type ParametrosSeguranca,
} from "../../services/estoqueSegurancaService";
import { ParametrosSegurancaForm } from "./ParametrosSegurancaForm";
import { TabelaSeguranca } from "./TabelaSeguranca";

export function EstoqueSegurancaPanel() {
  const { t } = useTranslation();
  const [params, setParams] = useState<ParametrosSeguranca>(PARAMETROS_PADRAO);
  const { calculo, semGiro } = useEstoqueSeguranca(params);
  const { porProduto } = useRegrasPontoPedido();
  const dados = calculo.data;

  useEffect(() => {
    if (calculo.error) {
      toast.error(t("estoqueSeguranca.erroToast", { motivo: mensagemParaUsuario(calculo.error) }));
    }
  }, [calculo.error, t]);

  return (
    <div className="space-y-6 p-4">
      <Card>
        <CardHeader>
          <CardTitle>{t("estoqueSeguranca.parametros")}</CardTitle>
          <CardDescription>{t("estoqueSeguranca.somenteLeitura")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ParametrosSegurancaForm
            valor={params}
            carregando={calculo.isFetching}
            onAplicar={setParams}
          />
        </CardContent>
      </Card>

      {!!semGiro.data && dados && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p>
            {t("estoqueSeguranca.avisoSemGiro", {
              count: semGiro.data,
              total: dados.total_produtos,
            })}
          </p>
        </div>
      )}

      {calculo.isLoading && (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {calculo.isError && (
        <ErrorState
          message={mensagemParaUsuario(calculo.error)}
          onRetry={() => calculo.refetch()}
        />
      )}

      {dados && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard title={t("estoqueSeguranca.statProdutos")} value={dados.total_produtos} />
            <StatCard
              title={t("estoqueSeguranca.statAbaixoSeguro")}
              value={dados.total_abaixo_do_seguro}
            />
            <StatCard
              title={t("estoqueSeguranca.statAbaixoPonto")}
              value={dados.total_abaixo_do_ponto}
            />
          </div>
          <Card>
            <CardContent className="pt-6">
              {dados.produtos.length === 0 ? (
                <EmptyState
                  icon={<PackageCheck className="h-8 w-8 text-success" />}
                  title={t("estoqueSeguranca.vazioTitulo")}
                  description={t("estoqueSeguranca.vazioDescricao")}
                />
              ) : (
                <TabelaSeguranca produtos={dados.produtos} regras={porProduto} />
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
