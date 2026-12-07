import { Info, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/AsyncStates";
import { useIpWhitelist } from "@/hooks/useIpWhitelist";
import { LIMITE_IPS } from "@/services/ipWhitelistService";
import { IpNovoForm } from "./acessoIp/IpNovoForm";
import { IpTabela } from "./acessoIp/IpTabela";

export default function AcessoIpPage() {
  const { t } = useTranslation();
  const { lista, criar, alternar, excluir } = useIpWhitelist();
  const itens = lista.data ?? [];

  const executar = async (acao: () => Promise<unknown>, ok: string): Promise<boolean> => {
    try {
      await acao();
      toast.success(t(ok));
      return true;
    } catch {
      toast.error(t("acessoIp.toast.erro"));
      return false;
    }
  };

  return (
    <AppLayout title={t("acessoIp.titulo")} showBack>
      <PageTransition>
        <div className="space-y-6 p-4">
          <p className="text-sm text-muted-foreground">{t("acessoIp.descricao")}</p>
          <Alert>
            <Info className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{t("acessoIp.aviso.titulo")}</AlertTitle>
            <AlertDescription>{t("acessoIp.aviso.texto")}</AlertDescription>
          </Alert>
          <Card>
            <CardContent className="p-4">
              <IpNovoForm
                salvando={criar.isPending}
                onSalvar={(v) => executar(() => criar.mutateAsync(v), "acessoIp.toast.criado")}
              />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              {lista.isError ? (
                <ErrorState message={t("acessoIp.erro")} onRetry={() => lista.refetch()} />
              ) : lista.isLoading ? (
                <div className="space-y-3" role="status" aria-label={t("common.loading")}>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : itens.length === 0 ? (
                <EmptyState
                  icon={<ShieldCheck className="h-10 w-10 text-muted-foreground" />}
                  title={t("acessoIp.vazio.titulo")}
                  description={t("acessoIp.vazio.descricao")}
                />
              ) : (
                <div className="space-y-3">
                  <IpTabela
                    itens={itens}
                    onAlternar={(id, ativo) =>
                      executar(
                        () => alternar.mutateAsync({ id, ativo }),
                        "acessoIp.toast.atualizado"
                      )
                    }
                    onExcluir={(id) =>
                      executar(() => excluir.mutateAsync(id), "acessoIp.toast.excluido")
                    }
                  />
                  {itens.length >= LIMITE_IPS && (
                    <p className="text-xs text-muted-foreground">
                      {t("acessoIp.limite", { count: LIMITE_IPS })}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
