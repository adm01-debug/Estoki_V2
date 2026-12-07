import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { BasePageTemplate } from "@/components/templates/BasePageTemplate";
import { EmptyState, ErrorState } from "@/components/common/AsyncStates";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBackups } from "@/hooks/useBackups";
import { mensagemParaUsuario } from "@/lib/edge/invoke";
import { ehBackupParcial } from "@/services/backupService";
import { BackupsTabela } from "./backups/BackupsTabela";
import { GerarBackupButton } from "./backups/GerarBackupButton";

export default function BackupsPage() {
  const { t } = useTranslation();
  const { lista, gerar, baixar } = useBackups();

  const aoGerar = () =>
    gerar.mutate(undefined, {
      onSuccess: () => toast.success(t("backups.sucessoGerado")),
      onError: (e) => toast.error(mensagemParaUsuario(e)),
    });

  const aoBaixar = (nome: string) =>
    baixar.mutate(nome, {
      onError: (e) => toast.error(t("backups.falhaBaixar", { motivo: mensagemParaUsuario(e) })),
    });

  const parcial = gerar.isError && ehBackupParcial(gerar.error);
  const falhaGerar = gerar.isError && !parcial;

  return (
    <AppLayout showBack>
      <Helmet>
        <title>{t("backups.titulo")}</title>
      </Helmet>
      <BasePageTemplate
        title={t("backups.titulo")}
        description={t("backups.descricao")}
        headerActions={<GerarBackupButton gerando={gerar.isPending} onGerar={aoGerar} />}
      >
        <Alert>
          <Info className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>{t("backups.avisoTitulo")}</AlertTitle>
          <AlertDescription>{t("backups.avisoTexto")}</AlertDescription>
        </Alert>

        {parcial && (
          <Alert className="border-warning/50 bg-warning/10 text-warning">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{t("backups.parcialTitulo")}</AlertTitle>
            <AlertDescription>{(gerar.error as Error).message}</AlertDescription>
          </Alert>
        )}

        {falhaGerar && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{t("backups.falhaGerarTitulo")}</AlertTitle>
            <AlertDescription>{mensagemParaUsuario(gerar.error)}</AlertDescription>
          </Alert>
        )}

        {gerar.isSuccess && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{gerar.data.fileName}</AlertTitle>
            <AlertDescription>
              {Object.entries(gerar.data.counts)
                .map(([tabela, n]) => `${tabela}: ${n}`)
                .join(" · ")}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardContent className="p-0">
            {lista.isLoading ? (
              <div className="space-y-2 p-4" role="status" aria-label={t("common.loading")}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : lista.isError ? (
              <ErrorState
                message={t("backups.erroCarregar", { motivo: mensagemParaUsuario(lista.error) })}
                onRetry={() => void lista.refetch()}
              />
            ) : lista.data && lista.data.length > 0 ? (
              <BackupsTabela
                backups={lista.data}
                baixando={baixar.isPending ? (baixar.variables ?? null) : null}
                onBaixar={aoBaixar}
              />
            ) : (
              <EmptyState
                title={t("backups.vazioTitulo")}
                description={t("backups.vazioDescricao")}
              />
            )}
          </CardContent>
        </Card>
      </BasePageTemplate>
    </AppLayout>
  );
}
