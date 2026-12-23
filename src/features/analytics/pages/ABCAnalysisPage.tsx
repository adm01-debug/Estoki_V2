import { useState } from "react";
import { SEO } from "@/components/common/SEO";
import AppLayout from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErroCurvaABC, useCurvaABC } from "../hooks/useCurvaABC";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { RefreshCw, Loader2 } from "lucide-react";
import { ABCStatsCards } from "@/components/analytics/abc/ABCStatsCards";
import { ABCCharts } from "@/components/analytics/abc/ABCCharts";
import { ABCProductList } from "@/components/analytics/abc/ABCProductList";
import { ABCActionsList } from "@/components/analytics/abc/ABCActionsList";

export default function CurvaABCPage() {
  const { produtos, loading, error, truncado, recalcular, getEstatisticas } = useCurvaABC();
  const estatisticas = getEstatisticas();
  // produtos.curva_abc so aceita UPDATE de admin/supervisor (policy "Admins and supervisors can
  // update products", supabase/migrations/20260516140930_*.sql:32-36): sem o papel, o botao fica
  // desabilitado em vez de o clique falhar calado.
  const { hasRole } = useAuth();
  const podeGravar = hasRole("supervisor");

  const [tab, setTab] = useState("analise");
  const [recalculando, setRecalculando] = useState(false);

  // O botao grava em producao: enquanto a leitura nao terminou, falhou ou veio incompleta, nao ha
  // o que gravar — antes ele ficava habilitado e devolvia "nenhum produto mudou de classe" sobre
  // uma lista vazia, ou seja, toast verde em cima de estado quebrado.
  const motivoBloqueio = !podeGravar
    ? "Apenas admin ou supervisor pode gravar a curva ABC"
    : error
      ? "Corrija o erro de carregamento antes de gravar"
      : truncado
        ? "Leitura incompleta: gravação bloqueada"
        : loading
          ? "Aguarde o cálculo terminar"
          : undefined;

  const handleRecalcular = async () => {
    setRecalculando(true);
    try {
      const alterados = await recalcular();
      toast.success(
        alterados > 0
          ? `Curva ABC gravada: ${alterados} produto(s) mudaram de classe`
          : "Curva ABC conferida: nenhum produto mudou de classe"
      );
    } catch (err) {
      // ErroCurvaABC traz mensagem propria em PT-BR (gravacao parcial / leitura truncada).
      toast.error(
        err instanceof ErroCurvaABC ? err.message : "Não foi possível atualizar a curva ABC"
      );
    } finally {
      setRecalculando(false);
    }
  };

  return (
    <>
      <SEO
        title="Curva ABC"
        path="/curva-abc"
        description="Análise ABC de produtos por giro, valor e criticidade no ESTOKI WMS."
      />
      <AppLayout title="Curva ABC" showBack>
        <PageTransition>
          <div className="space-y-6 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Análise Curva ABC</h2>
                <p className="text-sm text-muted-foreground">
                  Classificação por movimento acumulado dos últimos 30 dias: A = 80% das saídas, B =
                  15%, C = 5%. Atualizar grava o resultado em produtos.curva_abc
                </p>
              </div>
              <Button
                onClick={handleRecalcular}
                disabled={recalculando || !!motivoBloqueio}
                title={motivoBloqueio}
                className="gap-2"
              >
                {recalculando ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Atualizar
              </Button>
            </div>

            {error ? (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
                Não foi possível carregar a curva ABC: {error}
              </div>
            ) : loading ? (
              <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {truncado && (
                  <div className="rounded-md border border-warning/50 bg-warning/10 p-4 text-sm text-warning">
                    A base passou do limite de leitura: a classificação abaixo está incompleta e a
                    gravação ficou bloqueada.
                  </div>
                )}
                <ABCStatsCards estatisticas={estatisticas} />

                <Tabs value={tab} onValueChange={setTab} className="space-y-4">
                  <TabsList className="flex w-full sm:grid sm:grid-cols-3">
                    <TabsTrigger value="analise">Análise Detalhada</TabsTrigger>
                    <TabsTrigger value="produtos">Lista de Produtos</TabsTrigger>
                    <TabsTrigger value="acoes">Plano de Ação</TabsTrigger>
                  </TabsList>

                  <TabsContent value="analise" className="space-y-4 pt-2">
                    <ABCCharts estatisticas={estatisticas} produtos={produtos} />
                  </TabsContent>

                  <TabsContent value="produtos" className="space-y-4 pt-2">
                    <ABCProductList produtos={produtos} />
                  </TabsContent>

                  <TabsContent value="acoes" className="space-y-4 pt-2">
                    <ABCActionsList produtos={produtos} />
                  </TabsContent>
                </Tabs>
              </>
            )}
          </div>
        </PageTransition>
      </AppLayout>
    </>
  );
}
