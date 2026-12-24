import { AlertasCharts } from "@/components/charts/WMSModuleCharts";
import { SEO } from "@/components/common/SEO";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { AppLayout } from "@/components/layout/AppLayout";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Volume2, VolumeX, Settings, History } from "lucide-react";
import { useKPIAlerts } from "@/features/analytics/hooks/useKPIAlerts";
import { AlertasResumoCards } from "@/components/alertas/AlertasResumoCards";
import { AlertasHistoricoTable, AlertaHistorico } from "@/components/alertas/AlertasHistoricoTable";
import {
  AlertasConfigTable,
  type AlteracaoAlerta,
  type ConfigAlerta,
} from "@/components/alertas/AlertasConfigTable";
import { ErrorState } from "@/components/common/AsyncStates";
import { mapSeveridade } from "@/components/notification/notificationHelpers";
import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

export default function AlertasInteligentesPage() {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const { hasRole, user } = useAuth();
  const podeTratarAlerta = hasRole("supervisor");
  const queryClient = useQueryClient();
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [filtroSeveridade, setFiltroSeveridade] = useState<string>("todos");
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");

  const filtrosAtuais = useMemo(
    () => ({ severidade: filtroSeveridade, status: filtroStatus }),
    [filtroSeveridade, filtroStatus]
  );

  const aplicarFiltros = useCallback((filtros: Record<string, unknown>) => {
    setFiltroSeveridade(typeof filtros.severidade === "string" ? filtros.severidade : "todos");
    setFiltroStatus(typeof filtros.status === "string" ? filtros.status : "todos");
  }, []);

  useApplyDefaultSavedFilter("alertas", aplicarFiltros);

  const { criticalAlerts, hasCriticalAlerts } = useKPIAlerts({
    enabled: alertsEnabled,
    soundEnabled,
  });

  const {
    data: historico = [],
    isLoading: loadingHistorico,
    isError: erroHistorico,
    refetch,
  } = useQuery({
    queryKey: ["alertas_historico", filtroSeveridade, filtroStatus],
    queryFn: async () => {
      let query = supabase
        .from("alertas_historico")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (filtroSeveridade !== "todos")
        query = query.eq(
          "severidade",
          filtroSeveridade as "aviso" | "critico" | "info" | "urgente"
        );
      if (filtroStatus !== "todos")
        query = query.eq(
          "status",
          filtroStatus as "ativo" | "ignorado" | "reconhecido" | "resolvido"
        );
      const { data, error } = await query;
      if (error) throw error;
      // `urgente` caia em "info" no ternario antigo: o alerta mais grave aparecia como
      // o mais brando. `mapSeveridade` é a mesma régua do sino de notificações.
      const alertas: AlertaHistorico[] = (data || []).map((item) => ({
        id: item.id,
        titulo: item.titulo,
        mensagem: item.mensagem,
        severidade: mapSeveridade(item.severidade),
        status: item.status,
        dados_contexto: (item.dados_contexto ?? undefined) as Record<string, unknown> | undefined,
        created_at: item.created_at,
      }));
      return alertas;
    },
  });

  // A tela so recarregava depois de uma acao local: alerta criado pelo cron
  // (stock-alert, 06:45) ou tratado em outra aba nao aparecia até o F5.
  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    const canal = supabase
      .channel(`alertas_inteligentes_page-${Math.random().toString(36).slice(2)}`)
      // F056: topico fixo entre abas. Com o mesmo nome, a segunda aba assumia o canal da
      // primeira, eventos se perdiam e o removeChannel de uma derrubava a outra.
      // Nome unico por montagem (mesmo padrao dos demais hooks de tempo real).
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "alertas_historico", ...filtroTenant },
        () => void refetch()
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [refetch, filtroTenant]);

  const { data: configAlertas = [] } = useQuery({
    queryKey: ["alertas_config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("alertas_config")
        .select("*")
        .order("tipo")
        .limit(500);
      if (error) throw error;
      return data;
    },
  });

  const salvarConfigAlerta = async (tipo: ConfigAlerta["tipo"], alteracao: AlteracaoAlerta) => {
    try {
      // Sem `.select("id")` o UPDATE barrado pela policy de admin afeta 0 linhas, não
      // devolve `error`, e a tela dava a configuração como salva sem ter gravado nada.
      const resultado = await supabase
        .from("alertas_config")
        .update(alteracao)
        .eq("tipo", tipo)
        .select("id");
      exigirLinhaAfetada(resultado, `salvar a configuração do alerta ${tipo}`);
      await queryClient.invalidateQueries({ queryKey: ["alertas_config"] });
      toast.success(`Configuração de ${tipo} atualizada`);
      return true;
    } catch (erro) {
      toast.error("Não foi possível salvar a configuração", {
        description: erro instanceof Error ? erro.message : String(erro),
      });
      return false;
    }
  };

  /**
   * Os dois handlers descartavam o resultado do update: sem ler `error` e sem
   * `.select()`, UPDATE barrado pela RLS afeta 0 linhas e volta "sucesso" — a tela
   * dava o alerta como tratado sem ter gravado nada. Agora grava tambem QUEM tratou
   * e QUANDO (colunas `reconhecido_por`/`data_reconhecimento` e
   * `resolvido_por`/`data_resolucao` ja existiam e ficavam sempre nulas) e so avisa
   * sucesso depois de confirmar a linha afetada.
   */
  const marcarAlerta = async (
    id: string,
    status: "reconhecido" | "resolvido" | "ignorado",
    statusDeOrigem: ("ativo" | "reconhecido")[],
    extra: Record<string, string | null>
  ) => {
    // Etapa 290: a leitura de alertas e liberada a qualquer autenticado, mas a escrita
    // em alertas_historico e de admin/supervisor
    // (supabase/migrations/20260531125120_59015d9b-23c6-463b-a314-f807c5b7602c.sql:6-11).
    // Sem esta checagem o clique virava UPDATE barrado pela RLS, com erro cru.
    if (!podeTratarAlerta) {
      toast.error(`Marcar o alerta como ${status} é ação de supervisor`, {
        description: "Seu perfil não tem permissão para tratar alertas.",
      });
      return;
    }
    try {
      // Sem o filtro de status de origem, dois cliques (ou duas abas) reescreviam um
      // alerta já resolvido. `src/lib/state-machines.ts:69-70` define as transições
      // válidas; aqui o banco recusa a inválida devolvendo 0 linhas.
      const resultado = await supabase
        .from("alertas_historico")
        .update({ status, ...extra })
        .eq("id", id)
        .in("status", statusDeOrigem)
        .select("id");
      exigirLinhaAfetada(resultado, `marcar o alerta como ${status}`);
      await refetch();
      toast.success(`Alerta ${status}`);
    } catch (erro) {
      toast.error(`Não foi possível marcar o alerta como ${status}`, {
        description:
          erro instanceof Error
            ? `${erro.message} O alerta pode já ter sido tratado em outra aba.`
            : String(erro),
      });
    }
  };

  const handleReconhecer = (id: string) =>
    marcarAlerta(id, "reconhecido", ["ativo"], {
      reconhecido_por: user?.id ?? null,
      data_reconhecimento: new Date().toISOString(),
    });

  const handleResolver = (id: string) =>
    marcarAlerta(id, "resolvido", ["ativo", "reconhecido"], {
      resolvido_por: user?.id ?? null,
      data_resolucao: new Date().toISOString(),
    });

  const handleIgnorar = (id: string) => marcarAlerta(id, "ignorado", ["ativo", "reconhecido"], {});

  return (
    <>
      <SEO
        title="Alertas Inteligentes"
        path="/alertas"
        description="Alertas de KPI, SLA, qualidade e ruptura com notificações em tempo real."
      />
      <AppLayout title="Alertas Inteligentes" showBack>
        <div className="space-y-6 p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <Bell className="h-6 w-6 text-primary" />
                Central de Alertas
              </h1>
              <p className="text-muted-foreground">Monitoramento inteligente de KPIs e operações</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="alerts-enabled"
                  checked={alertsEnabled}
                  onCheckedChange={setAlertsEnabled}
                />
                <Label htmlFor="alerts-enabled">Alertas ativos</Label>
              </div>
              <div className="flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <VolumeX className="h-4 w-4 text-muted-foreground" />
                )}
                <Switch
                  id="sound-enabled"
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                />
                <Label htmlFor="sound-enabled">Som</Label>
              </div>
            </div>
          </div>

          <AlertasResumoCards
            criticosCount={criticalAlerts.length}
            avisosCount={0}
            reconhecidosCount={historico.filter((a) => a.status === "reconhecido").length}
            resolvidosCount={historico.filter((a) => a.status === "resolvido").length}
            hasCriticalAlerts={hasCriticalAlerts}
          />

          {historico.length > 0 && <AlertasCharts historico={historico} />}

          <Tabs defaultValue="historico" className="space-y-4">
            <TabsList>
              <TabsTrigger value="historico">
                <History className="mr-2 h-4 w-4" />
                Histórico
              </TabsTrigger>
              <TabsTrigger value="config">
                <Settings className="mr-2 h-4 w-4" />
                Configurações
              </TabsTrigger>
            </TabsList>
            <TabsContent value="historico">
              {erroHistorico ? (
                <ErrorState
                  message="Não foi possível carregar o histórico de alertas."
                  onRetry={() => void refetch()}
                />
              ) : (
                <>
                  <div className="flex justify-end">
                    <SavedFiltersDropdown
                      entityType="alertas"
                      currentFilters={filtrosAtuais}
                      onApplyFilter={aplicarFiltros}
                    />
                  </div>
                  <AlertasHistoricoTable
                    historico={historico}
                    loading={loadingHistorico}
                    filtroSeveridade={filtroSeveridade}
                    filtroStatus={filtroStatus}
                    onChangeSeveridade={setFiltroSeveridade}
                    onChangeStatus={setFiltroStatus}
                    onReconhecer={handleReconhecer}
                    onResolver={handleResolver}
                    onIgnorar={handleIgnorar}
                  />
                </>
              )}
            </TabsContent>
            <TabsContent value="config">
              <AlertasConfigTable
                configAlertas={configAlertas}
                podeEditar={hasRole("admin")}
                onSalvar={salvarConfigAlerta}
              />
            </TabsContent>
          </Tabs>
        </div>
      </AppLayout>
    </>
  );
}
