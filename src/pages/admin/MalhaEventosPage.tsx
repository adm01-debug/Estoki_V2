import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshCw } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/AsyncStates";
import { SaudeFila } from "@/components/admin/eventos/SaudeFila";
import { SaidasTabela } from "@/components/admin/eventos/SaidasTabela";
import { EntradasTabela } from "@/components/admin/eventos/EntradasTabela";
import { ReenviarJanelaDialog } from "@/components/admin/eventos/ReenviarJanelaDialog";
import {
  useEntradasEventos,
  useResumoEventos,
  useSaidasEventos,
  type StatusEntrega,
} from "@/hooks/useMalhaEventos";
import { useAcoesMalhaEventos } from "@/hooks/useAcoesMalhaEventos";

const STATUS: StatusEntrega[] = ["pendente", "enviando", "erro", "entregue", "morto"];
const TODOS = "todos";

export default function MalhaEventosPage() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<string>(TODOS);
  const [pendentes, setPendentes] = useState(false);

  const resumo = useResumoEventos();
  const saidas = useSaidasEventos(status === TODOS ? {} : { status: status as StatusEntrega });
  const entradas = useEntradasEventos(pendentes);
  const acoes = useAcoesMalhaEventos();

  return (
    <AppLayout title={t("malhaEventos.titulo")} showBack>
      <PageTransition>
        <div className="space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">{t("malhaEventos.descricao")}</p>
            <div className="flex gap-2">
              <ReenviarJanelaDialog
                destinos={resumo.data?.destinos ?? []}
                enviando={acoes.enviandoJanela}
                onConfirmar={acoes.aoReenviarJanela}
              />
              <Button
                variant="outline"
                onClick={() => {
                  void resumo.refetch();
                  void saidas.refetch();
                  void entradas.refetch();
                }}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {t("malhaEventos.acoes.atualizar")}
              </Button>
            </div>
          </div>

          <Tabs defaultValue="saude">
            <TabsList>
              <TabsTrigger value="saude">{t("malhaEventos.abas.saude")}</TabsTrigger>
              <TabsTrigger value="saidas">{t("malhaEventos.abas.saidas")}</TabsTrigger>
              <TabsTrigger value="entradas">{t("malhaEventos.abas.entradas")}</TabsTrigger>
            </TabsList>

            <TabsContent value="saude">
              <Card>
                <CardContent className="p-4">
                  {resumo.isError ? (
                    <ErrorState
                      message={t("malhaEventos.saude.erro")}
                      onRetry={() => void resumo.refetch()}
                    />
                  ) : resumo.isLoading || !resumo.data ? (
                    <div className="space-y-3" role="status" aria-label={t("common.loading")}>
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                      ))}
                    </div>
                  ) : (
                    <SaudeFila resumo={resumo.data} />
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="saidas">
              <Card>
                <CardContent className="space-y-4 p-4">
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger className="w-56" aria-label={t("malhaEventos.colunas.status")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={TODOS}>{t("malhaEventos.filtro.todos")}</SelectItem>
                      {STATUS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {t(`malhaEventos.status.${s}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <SaidasTabela
                    itens={saidas.data ?? []}
                    carregando={saidas.isLoading}
                    erro={saidas.isError}
                    recarregar={() => void saidas.refetch()}
                    reenfileirar={acoes.aoReenfileirar}
                    reenfileirando={acoes.reenfileirando}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="entradas">
              <Card>
                <CardContent className="space-y-4 p-4">
                  <Button
                    variant={pendentes ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPendentes((p) => !p)}
                  >
                    {t("malhaEventos.filtro.soPendentes")}
                  </Button>
                  <EntradasTabela
                    itens={entradas.data ?? []}
                    carregando={entradas.isLoading}
                    erro={entradas.isError}
                    recarregar={() => void entradas.refetch()}
                    reprocessar={acoes.aoReprocessar}
                    reprocessando={acoes.reprocessando}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
