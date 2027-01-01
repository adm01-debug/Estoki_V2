import { SEO } from "@/components/common/SEO";
import { useState, useMemo, useCallback } from "react";
import {
  format,
  subDays,
  startOfDay,
  endOfDay,
  isWithinInterval,
  eachDayOfInterval,
  differenceInDays,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { exportToExcel } from "@/utils/exportExcel";
import { exportToCSV } from "@/lib/export";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend,
  Line,
} from "recharts";
import { useAuditLog } from "@/hooks/useAuditLog";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { dataLocalISO } from "@/lib/dataLocal";
import { toast } from "sonner";
import {
  ArrowRightLeft,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Loader2,
  GitCompareArrows,
  AlertTriangle,
  PackageSearch,
  Clock,
  Download,
  GripVertical,
  LayoutDashboard,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Sortable } from "@/components/dnd/Sortable";
import { useMovimentacoes } from "@/hooks/useMovimentacoes";
import type { TipoMovimentacao } from "@/types/movimentacao";
import { RelatorioFilters, tipoLabels } from "@/components/relatorios/RelatorioFilters";
import { RelatorioTable } from "@/components/relatorios/RelatorioTable";

const CHART_COLORS: Record<string, string> = {
  entradas: "#22c55e",
  saidas: "#ef4444",
  recebimento_nf: "#3b82f6",
  armazenamento: "#8b5cf6",
  separacao: "#f59e0b",
  saida_transporte: "#ef4444",
  entrega: "#22c55e",
  ajuste_estoque: "#6b7280",
};

export default function RelatoriosPage() {
  const { log } = useAuditLog();
  const [operadorFiltro, setOperadorFiltro] = useState<string>("todos");
  const [metaDiaria, setMetaDiaria] = useState<number>(100);
  const [searchTerm, setSearchTerm] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState<string>("todos");
  const [dataInicio, setDataInicio] = useState<Date>(subDays(new Date(), 30));
  const [dataFim, setDataFim] = useState<Date>(new Date());
  // O periodo selecionado precisa ir para a consulta: sem isso os KPIs de 30 dias
  // eram calculados sobre as 50 movimentacoes mais recentes (E-155)
  const { movimentacoes, loading } = useMovimentacoes({ pageSize: 500, dataInicio, dataFim });
  const [exportando, setExportando] = useState(false);
  const [comparar, setComparar] = useState(false);
  const [reportTab, setReportTab] = useState("movimentacoes");
  const [widgets, setWidgets] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("estoki:relatorio-widgets");
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        const defaults = ["kpis", "evolucao", "porTipo", "tabela"];
        if (parsed.length > 0) return defaults.filter((w) => parsed.includes(w));
      }
    } catch {
      /* localStorage indisponível — usa padrão */
    }
    return ["kpis", "evolucao", "porTipo", "tabela"];
  });

  const WIDGET_OPCOES: Array<{ id: string; label: string }> = [
    { id: "kpis", label: "KPIs do Período" },
    { id: "evolucao", label: "Evolução Diária" },
    { id: "porTipo", label: "Por Tipo" },
    { id: "tabela", label: "Tabela Analítica" },
  ];

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const widgetToggle = useCallback((id: string) => {
    setWidgets((prev) => {
      const next = prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id];
      try {
        localStorage.setItem("estoki:relatorio-widgets", JSON.stringify(next));
      } catch {
        /* ignora */
      }
      return next;
    });
  }, []);

  const widgetReorder = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    setWidgets((prev) => {
      const from = prev.indexOf(activeId);
      const to = prev.indexOf(overId);
      if (from === -1 || to === -1) return prev;
      const next = arrayMove(prev, from, to);
      try {
        localStorage.setItem("estoki:relatorio-widgets", JSON.stringify(next));
      } catch {
        /* ignora */
      }
      return next;
    });
  }, []);

  // Operadores presentes no periodo carregado: o filtro nao dispara consulta nova
  const operadores = useMemo(() => {
    const mapa = new Map<string, string>();
    movimentacoes.forEach((mov) => {
      if (mov.operador_id) mapa.set(mov.operador_id, mov.operador_nome || "Operador");
    });
    return Array.from(mapa, ([id, nome]) => ({ id, nome })).sort((a, b) =>
      a.nome.localeCompare(b.nome)
    );
  }, [movimentacoes]);

  const dadosFiltrados = useMemo(
    () =>
      movimentacoes.filter((mov) => {
        const movDate = new Date(mov.created_at);
        const dentroDoPeriodo = isWithinInterval(movDate, {
          start: startOfDay(dataInicio),
          end: endOfDay(dataFim),
        });
        const matchSearch =
          searchTerm === "" ||
          mov.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mov.produto_nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mov.lote_numero?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchTipo = tipoFiltro === "todos" || mov.tipo === tipoFiltro;
        const matchOperador = operadorFiltro === "todos" || mov.operador_id === operadorFiltro;
        return dentroDoPeriodo && matchSearch && matchTipo && matchOperador;
      }),
    [movimentacoes, searchTerm, tipoFiltro, dataInicio, dataFim, operadorFiltro]
  );

  const kpis = useMemo(() => {
    const entradas = dadosFiltrados.filter(
      (m) => m.tipo === "recebimento_nf" || m.tipo === "devolucao"
    );
    const saidas = dadosFiltrados.filter(
      (m) => m.tipo === "saida_transporte" || m.tipo === "entrega"
    );
    return {
      totalMovimentacoes: dadosFiltrados.length,
      totalEntradas: entradas.reduce((acc, m) => acc + (m.quantidade || 0), 0),
      totalSaidas: saidas.reduce((acc, m) => acc + (m.quantidade || 0), 0),
      mediaDiaria:
        dadosFiltrados.length /
        Math.max(1, Math.ceil((dataFim.getTime() - dataInicio.getTime()) / (1000 * 60 * 60 * 24))),
    };
  }, [dadosFiltrados, dataInicio, dataFim]);

  const periodDays = useMemo(
    () => differenceInDays(dataFim, dataInicio) + 1,
    [dataInicio, dataFim]
  );
  const dadosPeriodoAnterior = useMemo(() => {
    if (!comparar) return null;
    const prevEnd = subDays(dataInicio, 1);
    const prevStart = subDays(prevEnd, periodDays - 1);
    const filtered = movimentacoes.filter((mov) =>
      isWithinInterval(new Date(mov.created_at), {
        start: startOfDay(prevStart),
        end: endOfDay(prevEnd),
      })
    );
    const entradas = filtered.filter((m) => m.tipo === "recebimento_nf" || m.tipo === "devolucao");
    const saidas = filtered.filter((m) => m.tipo === "saida_transporte" || m.tipo === "entrega");
    return {
      totalMovimentacoes: filtered.length,
      totalEntradas: entradas.reduce((acc, m) => acc + (m.quantidade || 0), 0),
      totalSaidas: saidas.reduce((acc, m) => acc + (m.quantidade || 0), 0),
      mediaDiaria: filtered.length / Math.max(1, periodDays),
      label: `${format(prevStart, "dd/MM")} - ${format(prevEnd, "dd/MM")}`,
    };
  }, [comparar, movimentacoes, dataInicio, periodDays]);

  const calcDelta = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const dadosEvolucao = useMemo(() => {
    const dias = eachDayOfInterval({ start: dataInicio, end: dataFim });
    return dias.map((dia) => {
      const movsDia = dadosFiltrados.filter(
        (m) => startOfDay(new Date(m.created_at)).getTime() === startOfDay(dia).getTime()
      );
      return {
        data: format(dia, "dd/MM", { locale: ptBR }),
        entradas: movsDia
          .filter((m) => m.tipo === "recebimento_nf" || m.tipo === "devolucao")
          .reduce((acc, m) => acc + (m.quantidade || 0), 0),
        saidas: movsDia
          .filter((m) => m.tipo === "saida_transporte" || m.tipo === "entrega")
          .reduce((acc, m) => acc + (m.quantidade || 0), 0),
        total: movsDia.length,
        meta: metaDiaria,
      };
    });
  }, [dadosFiltrados, dataInicio, dataFim, metaDiaria]);

  const dadosPorTipo = useMemo(() => {
    const agrupado: Record<string, number> = {};
    dadosFiltrados.forEach((m) => {
      agrupado[m.tipo] = (agrupado[m.tipo] || 0) + 1;
    });
    return Object.entries(agrupado).map(([tipo, quantidade]) => ({
      tipo: tipoLabels[tipo as TipoMovimentacao] || tipo,
      quantidade,
      cor: CHART_COLORS[tipo] || "#6b7280",
    }));
  }, [dadosFiltrados]);

  const handleExportPDF = useCallback(async () => {
    setExportando(true);
    try {
      const { jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text("ESTOKI WMS - Relatório Analítico", 14, 22);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(
        `Período: ${format(dataInicio, "dd/MM/yyyy")} a ${format(dataFim, "dd/MM/yyyy")}`,
        14,
        30
      );
      doc.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm")}`, 14, 35);

      const tableData = dadosFiltrados.map((m, i) => [
        i + 1,
        format(new Date(m.created_at), "dd/MM HH:mm"),
        tipoLabels[m.tipo] || m.tipo,
        m.descricao || "-",
        m.quantidade || 0,
        m.operador_nome || "-",
      ]);

      (doc as any).autoTable({
        startY: 45,
        head: [["#", "Data", "Tipo", "Descrição", "Qtd", "Operador"]],
        body: tableData,
        theme: "striped",
        headStyles: { fillStyle: "#3b82f6" },
      });

      doc.save(`relatorio-estoki-${format(new Date(), "yyyy-MM-dd")}.pdf`);
      toast.success("PDF exportado com sucesso!");
      log?.custom("export", "movimentacoes", {
        tipo: "pdf",
        periodo: `${format(dataInicio, "yyyy-MM-dd")} a ${format(dataFim, "yyyy-MM-dd")}`,
      });
    } catch (e) {
      console.error(e);
      toast.error("Erro ao exportar PDF");
    } finally {
      setExportando(false);
    }
  }, [dadosFiltrados, dataInicio, dataFim, log]);

  const handleExportExcel = useCallback(async () => {
    setExportando(true);
    try {
      const dados = dadosFiltrados.map((m) => ({
        "Data/Hora": format(new Date(m.created_at), "dd/MM/yyyy HH:mm"),
        Tipo: tipoLabels[m.tipo] || m.tipo,
        Descrição: m.descricao || "",
        Quantidade: m.quantidade || 0,
        Localização: m.localizacao || "",
        Responsável: m.operador_nome || "",
      }));
      exportToExcel(dados, {
        filename: `relatorio-movimentacoes-${format(new Date(), "yyyy-MM-dd")}`,
      });
      toast.success("Excel exportado com sucesso!");
    } catch {
      toast.error("Erro ao exportar Excel");
    } finally {
      setExportando(false);
    }
  }, [dadosFiltrados]);

  // F231: o botao "Exportar CSV" e os dois botoes da tabela da aba Estoque
  // estavam sem handler (exportToPDF/Excel eram `() => {}`).
  const handleExportCSV = useCallback(() => {
    if (dadosFiltrados.length === 0) {
      toast.error("Nenhuma movimentação no período para exportar");
      return;
    }
    const dados = dadosFiltrados.map((m) => ({
      "Data/Hora": format(new Date(m.created_at), "dd/MM/yyyy HH:mm"),
      Tipo: tipoLabels[m.tipo] || m.tipo,
      Descrição: m.descricao || "",
      Quantidade: m.quantidade || 0,
      Localização: m.localizacao || "",
      Responsável: m.operador_nome || "",
    }));
    exportToCSV(dados, `relatorio-movimentacoes-${format(new Date(), "yyyy-MM-dd")}`);
    toast.success("CSV exportado com sucesso!");
  }, [dadosFiltrados, tipoLabels]);

  // F235: os tres KPIs da aba Estoque eram numeros fixos (12 / 8 / 4.2x)
  // exibidos como se fossem dado de producao. Agora vem do banco.
  const { data: kpisEstoque } = useQuery({
    queryKey: ["relatorios", "kpis-estoque"],
    queryFn: async () => {
      const em30dias = dataLocalISO(new Date(Date.now() + 30 * 86400000));
      const [produtosRes, posicoesRes, fefoRes] = await Promise.all([
        supabase.from("produtos").select("id, estoque_minimo"),
        // O saldo alimenta dois KPIs de estoque: sem paginar, o recorte silencioso de 1000
        // linhas do PostgREST subcontava o saldo e os numeros apareciam menores que o real.
        buscarPaginado<{ produto_id: string; quantidade: number | null }>(
          (de, ate) =>
            supabase
              .from("estoque_posicao")
              .select("produto_id, quantidade")
              .order("posicao_id")
              .order("produto_id")
              .range(de, ate) as never
        ),
        supabase
          .from("lotes")
          .select("id", { count: "exact", head: true })
          .gt("quantidade_atual", 0)
          .not("data_validade", "is", null)
          .lte("data_validade", em30dias)
          .eq("eh_teste", false),
      ]);
      if (produtosRes.error) throw produtosRes.error;
      if (fefoRes.error) throw fefoRes.error;
      const saldoPorProduto = new Map<string, number>();
      for (const p of posicoesRes.linhas as Array<{
        produto_id: string;
        quantidade: number | null;
      }>) {
        saldoPorProduto.set(
          p.produto_id,
          (saldoPorProduto.get(p.produto_id) ?? 0) + (p.quantidade ?? 0)
        );
      }
      const produtos = (produtosRes.data ?? []) as Array<{
        id: string;
        estoque_minimo: number | null;
      }>;
      const monitorados = produtos.filter((p) => (p.estoque_minimo ?? 0) > 0);
      const rupturas = monitorados.filter(
        (p) => (saldoPorProduto.get(p.id) ?? 0) < (p.estoque_minimo ?? 0)
      ).length;
      return { rupturas, totalProdutos: monitorados.length, fefo: fefoRes.count ?? 0 };
    },
    staleTime: 60_000,
  });

  if (loading) {
    return (
      <AppLayout title="Relatórios" showBack>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Relatórios" showBack>
      <SEO
        title="Relatórios"
        description="Relatórios analíticos de estoque e movimentações."
        path="/relatorios"
      />
      <div className="space-y-6 p-4 pb-24">
        <Tabs value={reportTab} onValueChange={setReportTab} className="w-full">
          <TabsList className="grid grid-cols-2 md:w-[400px]">
            <TabsTrigger value="movimentacoes">Movimentações</TabsTrigger>
            <TabsTrigger value="estoque">Estoque & FEFO</TabsTrigger>
          </TabsList>

          <TabsContent value="movimentacoes" className="mt-6 space-y-6">
            <RelatorioFilters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              tipoFiltro={tipoFiltro}
              setTipoFiltro={setTipoFiltro}
              dataInicio={dataInicio}
              setDataInicio={setDataInicio}
              dataFim={dataFim}
              setDataFim={setDataFim}
              operadorFiltro={operadorFiltro}
              setOperadorFiltro={setOperadorFiltro}
              operadores={operadores}
              metaDiaria={metaDiaria}
              setMetaDiaria={setMetaDiaria}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <LayoutDashboard className="h-4 w-4" />
                Personalizar relatório
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={comparar ? "default" : "outline"}
                  size="sm"
                  onClick={() => setComparar(!comparar)}
                >
                  <GitCompareArrows className="mr-2 h-4 w-4" />
                  {comparar ? "Comparando" : "Comparar período anterior"}
                </Button>
                <div className="flex flex-wrap gap-1">
                  {WIDGET_OPCOES.map((opcao) => (
                    <Button
                      key={opcao.id}
                      variant={widgets.includes(opcao.id) ? "default" : "outline"}
                      size="sm"
                      className="h-8"
                      onClick={() => widgetToggle(opcao.id)}
                    >
                      {opcao.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <p className="-mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <GripVertical className="h-3.5 w-3.5" />
              Arraste os widgets para reordenar ou use os botões para mostrar/ocultar.{" "}
              {widgets.length}/4 visíveis.
            </p>

            {comparar && dadosPeriodoAnterior && (
              <p className="-mt-4 text-xs text-muted-foreground">
                Comparando com: {dadosPeriodoAnterior.label}
              </p>
            )}

            <div className="flex flex-col gap-4">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={widgetReorder}
              >
                <SortableContext items={widgets} strategy={verticalListSortingStrategy}>
                  {widgets.includes("kpis") && (
                    <Sortable id="kpis">
                      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {[
                          {
                            label: "Total",
                            value: kpis.totalMovimentacoes,
                            prev: dadosPeriodoAnterior?.totalMovimentacoes,
                            icon: ArrowRightLeft,
                            color: "primary",
                          },
                          {
                            label: "Entradas",
                            value: kpis.totalEntradas,
                            prev: dadosPeriodoAnterior?.totalEntradas,
                            icon: TrendingUp,
                            color: "green-500",
                          },
                          {
                            label: "Saídas",
                            value: kpis.totalSaidas,
                            prev: dadosPeriodoAnterior?.totalSaidas,
                            icon: TrendingDown,
                            color: "red-500",
                          },
                          {
                            label: "Média/Dia",
                            value: Number(kpis.mediaDiaria.toFixed(1)),
                            prev: dadosPeriodoAnterior
                              ? Number(dadosPeriodoAnterior.mediaDiaria.toFixed(1))
                              : undefined,
                            icon: BarChart3,
                            color: "blue-500",
                          },
                        ].map((kpi) => {
                          const delta =
                            comparar && kpi.prev != null ? calcDelta(kpi.value, kpi.prev) : null;
                          return (
                            <Card key={kpi.label}>
                              <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                  <div className={`rounded-lg p-2 bg-${kpi.color}/10`}>
                                    <kpi.icon className={`h-5 w-5 text-${kpi.color}`} />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs text-muted-foreground">{kpi.label}</p>
                                    <p className="text-2xl font-bold">{kpi.value}</p>
                                    {delta !== null && (
                                      <div
                                        className={cn(
                                          "mt-0.5 flex items-center gap-1 text-xs",
                                          delta >= 0 ? "text-green-600" : "text-red-600"
                                        )}
                                      >
                                        {delta >= 0 ? (
                                          <TrendingUp className="h-3 w-3" />
                                        ) : (
                                          <TrendingDown className="h-3 w-3" />
                                        )}
                                        {delta >= 0 ? "+" : ""}
                                        {delta.toFixed(1)}%
                                        <span className="ml-1 text-muted-foreground">vs ant.</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </Sortable>
                  )}
                  {widgets.includes("evolucao") && (
                    <Sortable id="evolucao">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Evolução Diária</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={dadosEvolucao}>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                                <XAxis
                                  dataKey="data"
                                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                                />
                                <YAxis
                                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                                />
                                <Tooltip />
                                <Legend />
                                <Area
                                  type="monotone"
                                  dataKey="entradas"
                                  name="Entradas"
                                  stackId="1"
                                  stroke={CHART_COLORS.entradas}
                                  fill={CHART_COLORS.entradas}
                                  fillOpacity={0.6}
                                />
                                <Area
                                  type="monotone"
                                  dataKey="saidas"
                                  name="Saídas"
                                  stackId="2"
                                  stroke={CHART_COLORS.saidas}
                                  fill={CHART_COLORS.saidas}
                                  fillOpacity={0.6}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="meta"
                                  name="Meta Diária"
                                  stroke="#94a3b8"
                                  strokeDasharray="5 5"
                                  dot={false}
                                />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    </Sortable>
                  )}
                  {widgets.includes("porTipo") && (
                    <Sortable id="porTipo">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Por Tipo</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                              <RechartsPieChart>
                                <Pie
                                  data={dadosPorTipo}
                                  dataKey="quantidade"
                                  nameKey="tipo"
                                  cx="50%"
                                  cy="50%"
                                  outerRadius={80}
                                  label
                                >
                                  {dadosPorTipo.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.cor} />
                                  ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                              </RechartsPieChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    </Sortable>
                  )}
                  {widgets.includes("tabela") && (
                    <Sortable id="tabela">
                      <RelatorioTable
                        dados={dadosFiltrados}
                        exportando={exportando}
                        onExportPDF={handleExportPDF}
                        onExportExcel={handleExportExcel}
                      />
                    </Sortable>
                  )}
                </SortableContext>
              </DndContext>
            </div>
          </TabsContent>

          <TabsContent value="estoque" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card className="border-red-500/20 bg-red-500/5">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    Rupturas de Estoque
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpisEstoque?.rupturas ?? "—"}</div>
                  <p className="text-xs text-muted-foreground">Produtos abaixo do estoque mínimo</p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20 bg-amber-500/5">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <Clock className="h-4 w-4 text-amber-500" />
                    Alertas FEFO
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpisEstoque?.fefo ?? "—"}</div>
                  <p className="text-xs text-muted-foreground">Lotes com vencimento em 30 dias</p>
                </CardContent>
              </Card>
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <PackageSearch className="h-4 w-4 text-primary" />
                    Produtos Monitorados
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpisEstoque?.totalProdutos ?? "—"}</div>
                  <p className="text-xs text-muted-foreground">SKUs com estoque mínimo definido</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Top SKUs (Movimentação)</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleExportCSV}>
                    <Download className="mr-2 h-4 w-4" /> Exportar CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <RelatorioTable
                  dados={dadosFiltrados.slice(0, 10)}
                  exportando={exportando}
                  onExportPDF={handleExportPDF}
                  onExportExcel={handleExportExcel}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
