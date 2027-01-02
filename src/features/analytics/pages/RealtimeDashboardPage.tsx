import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/common/AsyncStates";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useFilialAtual } from "@/contexts/TenantContext";
import { dataLocalISO } from "@/lib/dataLocal";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Package,
  Warehouse,
  AlertTriangle,
  TrendingUp,
  Clock,
  Users,
  Zap,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

interface RealtimeKPI {
  totalProdutos: number;
  posicoesCupadas: number;
  posicoesTotal: number;
  lotesAtivos: number;
  triagemHoje: number;
  pickingHoje: number;
  alertasAtivos: number;
  tarefasPendentes: number;
}

/**
 * `filialId` vem do componente. `null` mantem o comportamento antigo (conta todas as filiais).
 * So `tarefas` entrou nesta PR: os contadores de produtos, posicoes e lotes continuam globais.
 */
async function fetchRealtimeKPIs(filialId: string | null): Promise<RealtimeKPI> {
  const hoje = dataLocalISO();
  const [produtos, posOcupadas, posTotal, lotes, triagem, picking, alertas, tarefas] =
    await Promise.all([
      supabase.from("produtos").select("id", { count: "exact", head: true }),
      supabase
        .from("posicoes_estoque")
        .select("id", { count: "exact", head: true })
        .neq("status", "livre"),
      supabase.from("posicoes_estoque").select("id", { count: "exact", head: true }),
      supabase
        .from("lotes")
        .select("id", { count: "exact", head: true })
        .eq("eh_teste", false)
        .in("status", ["recebido", "conferido"]),
      supabase
        .from("eventos_triagem")
        .select("id", { count: "exact", head: true })
        .gte("data_inicio", hoje),
      supabase
        .from("eventos_picking")
        .select("id", { count: "exact", head: true })
        .gte("data_inicio", hoje),
      supabase
        .from("alertas_historico")
        .select("id", { count: "exact", head: true })
        .eq("status", "ativo"),
      filialId
        ? supabase
            .from("tarefas")
            .select("id", { count: "exact", head: true })
            .eq("status", "pendente")
            .eq("warehouse_id", filialId)
        : supabase
            .from("tarefas")
            .select("id", { count: "exact", head: true })
            .eq("status", "pendente"),
    ]);
  return {
    totalProdutos: produtos.count || 0,
    posicoesCupadas: posOcupadas.count || 0,
    posicoesTotal: posTotal.count || 0,
    lotesAtivos: lotes.count || 0,
    triagemHoje: triagem.count || 0,
    pickingHoje: picking.count || 0,
    alertasAtivos: alertas.count || 0,
    tarefasPendentes: tarefas.count || 0,
  };
}

async function fetchRealtimeFeed(): Promise<any[]> {
  const { data } = await supabase
    .from("notificacoes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(8);
  return data || [];
}

const EMPTY_KPI: RealtimeKPI = {
  totalProdutos: 0,
  posicoesCupadas: 0,
  posicoesTotal: 0,
  lotesAtivos: 0,
  triagemHoje: 0,
  pickingHoje: 0,
  alertasAtivos: 0,
  tarefasPendentes: 0,
};

export default function DashboardTempoReal() {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const queryClient = useQueryClient();
  const filialAtual = useFilialAtual();
  const {
    data: kpis = EMPTY_KPI,
    isError: erroKpis,
    error: erroKpisObj,
    refetch: recarregarKpis,
  } = useQuery({
    // A filial entra na chave: sem isso a troca serve o cache da filial anterior.
    queryKey: ["realtime-kpis", filialAtual],
    queryFn: () => fetchRealtimeKPIs(filialAtual),
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
  const {
    data: feed = [],
    isError: erroFeed,
    error: erroFeedObj,
    refetch: recarregarFeed,
  } = useQuery({
    queryKey: ["realtime-feed"],
    queryFn: fetchRealtimeFeed,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [historico, setHistorico] = useState<any[]>([]);

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    const fetchHistorico = async () => {
      const { data: metricas } = await supabase
        .from("metricas_operacionais")
        .select("data, itens_triados, itens_separados, volumes_recebidos")
        .order("data", { ascending: false })
        .limit(12);

      if (metricas && metricas.length > 0) {
        setHistorico(
          metricas.reverse().map((m) => ({
            hora: new Date(m.data).toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
            }),
            triagem: m.itens_triados || 0,
            picking: m.itens_separados || 0,
            recebimento: m.volumes_recebidos || 0,
          }))
        );
      } else {
        setHistorico([]);
      }
    };
    fetchHistorico();

    // F240: cada evento de realtime disparava os 8 COUNT exatos do painel na hora. Num surto de
    // triagem/picking (dezenas de insercoes) isso virava rajada de contagens sobre a tabela
    // inteira. Agrupa numa janela de 400 ms antes de recarregar.
    let timerKpis: ReturnType<typeof setTimeout> | undefined;
    let timerFeed: ReturnType<typeof setTimeout> | undefined;
    const recarregarKpisAgrupado = () => {
      if (timerKpis) clearTimeout(timerKpis);
      timerKpis = setTimeout(
        () => queryClient.invalidateQueries({ queryKey: ["realtime-kpis"] }),
        400
      );
    };
    const recarregarFeedAgrupado = () => {
      if (timerFeed) clearTimeout(timerFeed);
      timerFeed = setTimeout(
        () => queryClient.invalidateQueries({ queryKey: ["realtime-feed"] }),
        400
      );
    };

    const channel = supabase
      .channel(`realtime-dashboard-${Math.random().toString(36).slice(2)}`)
      // F056: topico fixo entre abas. Com o mesmo nome, a segunda aba assumia o canal da
      // primeira, eventos se perdiam e o removeChannel de uma derrubava a outra.
      // Nome unico por montagem (mesmo padrao dos demais hooks de tempo real).
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "eventos_triagem", ...filtroTenant },
        () => {
          recarregarKpisAgrupado();
          recarregarFeedAgrupado();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "eventos_picking", ...filtroTenant },
        () => {
          recarregarKpisAgrupado();
          recarregarFeedAgrupado();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tarefas", ...filtroTenant },
        () => {
          recarregarKpisAgrupado();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "alertas_historico", ...filtroTenant },
        () => {
          recarregarKpisAgrupado();
          recarregarFeedAgrupado();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lotes", ...filtroTenant },
        () => {
          recarregarKpisAgrupado();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notificacoes", ...filtroTenant },
        () => {
          recarregarFeedAgrupado();
        }
      )
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    // Fallback para quando nenhum evento chega: recarrega a cada 30 s, mas nao com a aba em
    // segundo plano (tela de WMS fica aberta o dia inteiro).
    const interval = setInterval(() => {
      if (document.hidden) return;
      queryClient.invalidateQueries({ queryKey: ["realtime-kpis"] });
      setLastUpdate(new Date());
    }, 30000);

    return () => {
      if (timerKpis) clearTimeout(timerKpis);
      if (timerFeed) clearTimeout(timerFeed);
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [queryClient, filtroTenant]);

  const ocupacao =
    kpis.posicoesTotal > 0 ? Math.round((kpis.posicoesCupadas / kpis.posicoesTotal) * 100) : 0;

  const kpiCards = [
    { label: "Produtos Ativos", value: kpis.totalProdutos, icon: Package, color: "text-primary" },
    { label: "Ocupação", value: `${ocupacao}%`, icon: Warehouse, color: "text-info" },
    { label: "Lotes Ativos", value: kpis.lotesAtivos, icon: TrendingUp, color: "text-success" },
    { label: "Triagens Hoje", value: kpis.triagemHoje, icon: Activity, color: "text-warning" },
    { label: "Picking Hoje", value: kpis.pickingHoje, icon: Zap, color: "text-foreground" },
    {
      label: "Tarefas Pendentes",
      value: kpis.tarefasPendentes,
      icon: Clock,
      color: "text-muted-foreground",
    },
    {
      label: "Alertas Ativos",
      value: kpis.alertasAtivos,
      icon: AlertTriangle,
      color: kpis.alertasAtivos > 0 ? "text-destructive" : "text-success",
    },
    {
      label: "Posições Livres",
      value: kpis.posicoesTotal - kpis.posicoesCupadas,
      icon: Users,
      color: "text-info",
    },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">📡 Dashboard Tempo Real</h1>
          <p className="text-sm text-muted-foreground">Atualização automática via WebSocket</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div
              className={`h-2.5 w-2.5 rounded-full ${isConnected ? "animate-pulse bg-success" : "bg-destructive"}`}
            />
            <span className="text-xs text-muted-foreground">
              {isConnected ? "Conectado" : "Desconectado"}
            </span>
          </div>
          <Badge variant="outline" className="text-xs">
            <Clock className="mr-1 h-3 w-3" />
            {lastUpdate.toLocaleTimeString("pt-BR")}
          </Badge>
        </div>
      </div>

      {/* KPI Grid */}
      {erroKpis || erroFeed ? (
        <ErrorState
          message={`Não foi possível carregar os indicadores em tempo real: ${
            (erroKpisObj as Error | null)?.message ?? (erroFeedObj as Error | null)?.message ?? ""
          }`}
          onRetry={() => {
            if (erroKpis) recarregarKpis();
            if (erroFeed) recarregarFeed();
          }}
        />
      ) : null}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpiCards.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="glass-card transition-shadow hover:shadow-lg">
              <CardContent className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                  <motion.span
                    key={String(kpi.value)}
                    initial={{ scale: 1.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`text-2xl font-bold ${kpi.color}`}
                  >
                    {kpi.value}
                  </motion.span>
                </div>
                <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Gráfico de atividade */}
        <Card className="glass-card lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Activity className="h-4 w-4 text-primary" />
              Atividade do Dia
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historico.length === 0 ? (
              <div className="flex h-[250px] flex-col items-center justify-center gap-1 text-center text-xs text-muted-foreground">
                <Activity className="h-5 w-5 text-primary" />
                <span>Sem métricas operacionais registradas.</span>
                <span>O gráfico aparece assim que houver triagem, picking ou recebimento.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={historico}>
                  <defs>
                    <linearGradient id="colorTriagem" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPicking" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--info))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--info))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="hora"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="triagem"
                    stroke="hsl(var(--primary))"
                    fill="url(#colorTriagem)"
                    strokeWidth={2}
                    name="Triagem"
                  />
                  <Area
                    type="monotone"
                    dataKey="picking"
                    stroke="hsl(var(--info))"
                    fill="url(#colorPicking)"
                    strokeWidth={2}
                    name="Picking"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Feed ao vivo */}
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Zap className="h-4 w-4 text-warning" />
              Feed ao Vivo
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-[280px] space-y-2 overflow-y-auto">
            <AnimatePresence>
              {feed.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  Nenhuma atividade recente
                </p>
              ) : (
                feed.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: i * 0.03 }}
                    className="rounded-lg border border-border/50 bg-muted/30 p-2.5"
                  >
                    <p className="truncate text-xs font-medium text-foreground">{item.titulo}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{item.mensagem}</p>
                    <p className="mt-1 text-[9px] text-muted-foreground">
                      {new Date(item.created_at).toLocaleTimeString("pt-BR")}
                    </p>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
