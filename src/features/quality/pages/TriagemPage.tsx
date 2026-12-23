import { TriagemCharts } from "@/components/charts/WMSModuleCharts";
import { SEO } from "@/components/common/SEO";
import { exportRowsToCSV } from "@/lib/export";
import { usePullToRefresh } from "@/hooks/useTouchGestures";
import { PullToRefreshIndicator } from "@/components/mobile/SwipeableListItem";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  QrCode,
  ChevronRight,
  CheckCircle,
  ArrowUpDown,
  BarChart3,
  Play,
  Download,
  Trash2,
  CheckSquare,
  User,
  Clock,
  AlertTriangle,
  ChevronLeft,
  Target,
  Hammer,
  TrendingUp,
  Zap,
  Trophy,
  Star,
  ShieldCheck,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useTriagens } from "../hooks/useTriagens";
import { qualityService } from "@/services/qualityService";
import { IniciarTriagemDialog } from "../components/IniciarTriagemDialog";
import { BasePageTemplate } from "@/components/templates/BasePageTemplate";
import { RouteLoadingFallback } from "@/components/common/RouteLoadingFallback";
import { haptics } from "@/utils/haptics";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSelecaoPersistida } from "@/hooks/useSelecaoPersistida";
import { useTranslation } from "react-i18next";

// Modularized Components & Helpers
import { TriagemStatsCards } from "../components/formulario/TriagemStatsCards";
import { getStatus, statusConfig, formatDate } from "../components/formulario/triagemHelpers";
import { TriagemListItem } from "../components/triagem-page/TriagemListItem";
import { QuickScanner } from "../components/triagem-page/QuickScanner";
import { ordemFila } from "../services/triagemConclusao";

const ITEMS_PER_PAGE = 10;
type SortOrder = "data" | "resultado" | "fila";

export default function TriagemPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { triagens, isLoading, error, createTriagem, updateTriagem, refetch } = useTriagens({
    enableRealtime: true,
  });
  // U-144: a selecao sobrevive a ida e volta ao detalhe da triagem.
  const [selectedIds, setSelectedIds] = useSelecaoPersistida("selecao:triagem");
  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const clearSelection = () => setSelectedIds([]);

  const items = triagens || [];

  // E-136: acoes em massa das triagens selecionadas. Antes o botao "Acoes" so disparava
  // haptics.error() e nao fazia nada -- selecao existia sem nenhuma acao.
  const [confirmarUrgencia, setConfirmarUrgencia] = useState(false);
  const [priorizando, setPriorizando] = useState(false);

  const selecionadas = useMemo(
    () => (items as any[]).filter((item) => selectedIds.includes(item.id)),
    [items, selectedIds]
  );

  const exportarSelecionadas = useCallback(() => {
    if (!selecionadas.length) {
      toast.info("Nenhuma triagem selecionada");
      return;
    }
    haptics.light();
    const rows = selecionadas.map((t: any) => [
      t.id,
      t.lote_id ?? "",
      t.lotes?.numero_lote ?? "",
      t.lotes?.produtos?.nome ?? "",
      t.lotes?.produtos?.sku ?? "",
      t.fila ?? "",
      statusConfig[getStatus(t)].label,
      t.resultado ?? "",
      formatDate(t.data_inicio),
      formatDate(t.data_fim),
    ]);
    exportRowsToCSV(
      [
        "ID",
        "Lote",
        "Numero do lote",
        "Produto",
        "SKU",
        "Fila",
        "Status",
        "Resultado",
        "Inicio",
        "Fim",
      ],
      rows,
      `triagens_selecionadas_${new Date().toISOString().split("T")[0]}`
    );
    toast.success(`${rows.length} triagem(ns) exportada(s)`);
  }, [selecionadas]);

  const priorizarSelecionadas = useCallback(async () => {
    if (!selecionadas.length) return;
    setPriorizando(true);
    try {
      const { atualizadas } = await qualityService.atualizarVarias(selectedIds, {
        fila: "urgente",
      });
      await refetch();
      clearSelection();
      toast.success(`${atualizadas} triagem(ns) marcada(s) como urgente`);
    } catch {
      toast.error("Falha ao priorizar as triagens selecionadas");
    } finally {
      setPriorizando(false);
      setConfirmarUrgencia(false);
    }
  }, [selecionadas, selectedIds, refetch]);

  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get("status") || "todos");
  const [sortOrder, setSortOrder] = useState<SortOrder>("data");
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get("page") || "1"));
  // U-142: o modo foco e preferencia do operador — sobrevive ao recarregar.
  const [zenMode, setZenMode] = useLocalStorage("triagem-modo-foco", false);

  const containerRef = useRef<HTMLDivElement>(null);
  const painelFiltrosRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const {
    bind: bindPullRefresh,
    isRefreshing,
    pullDistance,
    pullThreshold,
  } = usePullToRefresh(async () => {
    await refetch();
  });

  useEffect(() => {
    if (containerRef.current) {
      bindPullRefresh(containerRef.current);
    }
  }, [bindPullRefresh]);

  useEffect(() => {
    if (!zenMode) return;
    const sair = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setZenMode(false);
    };
    window.addEventListener("keydown", sair);
    return () => window.removeEventListener("keydown", sair);
  }, [zenMode, setZenMode]);

  const filteredAndSortedItems = useMemo(() => {
    const filtered = (items as any[]).filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.lote_id?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

      const status = getStatus(item);
      const matchesStatus = statusFilter === "todos" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) => {
      switch (sortOrder) {
        case "data":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "resultado":
          return (a.resultado || "").localeCompare(b.resultado || "");
        // RB-100: fila Urgente > Evento > Diaria > Programada; dentro dela, a mais antiga primeiro.
        case "fila":
          return (
            ordemFila(a.fila) - ordemFila(b.fila) ||
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        default:
          return 0;
      }
    });

    return filtered;
  }, [items, searchTerm, statusFilter, sortOrder]);

  const handleExportCSV = useCallback(() => {
    const headers = ["ID", "Lote ID", "Resultado", "Data Inicio", "Data Fim", "Operador"];
    const rows = filteredAndSortedItems.map((t: any) => [
      t.id,
      t.lote_id || "",
      t.resultado || "Pendente",
      t.data_inicio,
      t.data_fim || "",
      t.operador_id || "",
    ]);
    exportRowsToCSV(headers, rows, `triagem_promo_${new Date().toISOString().split("T")[0]}`);
  }, [filteredAndSortedItems]);

  // Exportacao do painel de BI: uma linha por resultado com a contagem e a fatia do total.
  const handleExportBI = useCallback(() => {
    if (!items.length) {
      toast.info("Nenhuma triagem para exportar");
      return;
    }
    const total = items.length;
    const contagem = (["em_andamento", "aprovado", "reprovado", "ressalva"] as const).map(
      (status) => ({
        nome: statusConfig[status].label,
        qtd: items.filter((i) => getStatus(i as any) === status).length,
      })
    );
    const headers = ["Indicador", "Quantidade", "Percentual"];
    const rows = contagem.map((c) => [c.nome, c.qtd, `${((c.qtd / total) * 100).toFixed(1)}%`]);
    exportRowsToCSV(headers, rows, `triagem_bi_${new Date().toISOString().split("T")[0]}`);
    toast.success("Relatorio BI exportado");
  }, [items]);

  // Otimizacao: aplica o filtro do fornecedor recomendado (maior taxa de aprovacao)
  // para o operador priorizar o que esta travando o fluxo.
  const aplicarOtimizacao = useCallback(() => {
    const reprovados = items.filter(
      (i: any) => i.resultado === "reprovado" || i.resultado === "ressalva"
    );
    if (!reprovados.length) {
      toast.success("Nenhum item travado: o fluxo ja esta otimizado");
      return;
    }
    haptics.light();
    setStatusFilter("reprovado");
    setCurrentPage(1);
    toast.info(
      `${reprovados.length} item(ns) travado(s) priorizado(s). Filtro aplicado: Reprovados.`
    );
  }, [items]);

  const totalPages = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredAndSortedItems, currentPage]);

  // U-143: mudar de pagina e navegacao de verdade (replace: false), para o Voltar
  // devolver a pagina anterior; digitar filtro continua substituindo a entrada.
  const paginaAnterior = useRef(currentPage);
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("q", searchTerm);
    if (statusFilter && statusFilter !== "todos") params.set("status", statusFilter);
    if (currentPage > 1) params.set("page", currentPage.toString());

    const paginaMudou = paginaAnterior.current !== currentPage;
    paginaAnterior.current = currentPage;

    // Sem isso, voltar no historico empilharia a mesma URL de novo.
    if (params.toString() === searchParams.toString()) return;
    setSearchParams(params, { replace: !paginaMudou });
  }, [searchTerm, statusFilter, currentPage, searchParams, setSearchParams]);

  // Voltar/avancar no historico tem de mover a lista junto com a URL.
  const paginaDaUrl = parseInt(searchParams.get("page") || "1");
  useEffect(() => {
    setCurrentPage((atual) => (atual === paginaDaUrl ? atual : paginaDaUrl));
  }, [paginaDaUrl]);

  const stats = useMemo(() => {
    const emAndamento = (items as any[]).filter((i) => !i.data_fim).length;
    const aprovados = (items as any[]).filter((i) => i.resultado === "aprovado").length;
    const reprovados = (items as any[]).filter((i) => i.resultado === "reprovado").length;
    const retidosConserto = (items as any[]).filter(
      (i) =>
        i.resultado === "ressalva" ||
        i.resultado === "aprovado_parcial" ||
        i.resultado === "triagem_conferencia"
    ).length;
    const emGravacao = (items as any[]).filter((i) => i.status_producao === "em_gravacao").length;
    const emManuseio = (items as any[]).filter((i) => i.status_producao === "em_manuseio").length;
    const divergenciasVolume = (items as any[]).filter((i) => i.resultado === "divergente").length;

    const performance = (aprovados / (items.length || 1)) * 100;

    return {
      emAndamento,
      aprovados,
      reprovados,
      retidosConserto,
      emGravacao,
      emManuseio,
      divergenciasVolume,
      performance,
    };
  }, [items]);

  const [dialogTriagem, setDialogTriagem] = useState(false);

  // E-134: a triagem nasce a partir de um lote recebido, escolhido no dialogo — antes o
  // evento era criado so com `operador_id` e ficava sem origem.
  const handleIniciarTriagem = async (dados: {
    lote_id: string;
    quantidade_recebida: number | null;
    fila: "programada" | "urgente" | "diaria" | "evento";
  }) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const result = await createTriagem.mutateAsync({
        lote_id: dados.lote_id,
        quantidade_recebida: dados.quantidade_recebida,
        fila: dados.fila,
        operador_id: user?.id,
      });
      if (result) {
        setDialogTriagem(false);
        navigate(`/triagem/${result.id}`);
      }
    } catch (err) {
      toast.error("Erro ao iniciar triagem");
    }
  };

  const handleRefresh = useCallback(async () => {
    haptics.light();
    await refetch();
  }, [refetch]);

  if (isLoading) {
    return (
      <AppLayout showBack>
        <div className="p-4 md:p-6 lg:p-8">
          <RouteLoadingFallback type="dashboard" />
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout showBack>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="text-xl font-bold">Erro ao carregar triagem</h2>
          <p className="max-w-md text-muted-foreground">{error.message}</p>
          <Button onClick={handleRefresh} variant="outline" className="h-11 rounded-xl px-8">
            Tentar novamente
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout showBack>
      <SEO
        title="Triagem Operacional"
        description="Triagem de qualidade com amostragem automática e rastreabilidade."
        path="/triagem"
      />

      <BasePageTemplate
        title="Controle de Qualidade"
        description="Monitoramento de triagens, inspeção de lotes e conformidade técnica."
        headerActions={
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="hidden h-10 gap-2 rounded-xl border-border/40 text-[10px] font-bold tracking-wider uppercase sm:flex"
              onClick={() => {
                haptics.light();
                handleExportCSV();
              }}
            >
              <Download className="h-4 w-4" /> Exportar
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-10 gap-2 rounded-xl border-border/40 text-[10px] font-bold tracking-wider uppercase"
              onClick={() => {
                haptics.light();
                navigate("/scanner");
              }}
            >
              <QrCode className="h-4 w-4" />{" "}
              <span className="sr-only md:not-sr-only md:inline">Scanner</span>
            </Button>
            <Button
              size="sm"
              variant={zenMode ? "secondary" : "outline"}
              className="h-10 gap-2 rounded-xl border-border/40 text-[10px] font-bold tracking-wider uppercase"
              onClick={() => {
                haptics.light();
                setZenMode(!zenMode);
              }}
            >
              {zenMode ? <Target className="h-4 w-4" /> : <BarChart3 className="h-4 w-4" />}{" "}
              <span className="sr-only md:not-sr-only md:inline">
                {zenMode ? "Sair Zen" : "Modo Zen"}
              </span>
            </Button>
            <Button
              size="sm"
              className="glow-button h-10 gap-2 rounded-xl text-[10px] font-bold tracking-wider uppercase"
              onClick={() => {
                haptics.medium();
                setDialogTriagem(true);
              }}
            >
              <Play className="h-4 w-4" />{" "}
              <span className="sr-only md:not-sr-only md:inline">Nova Triagem</span>
            </Button>
          </div>
        }
      >
        <div ref={containerRef} className="relative space-y-6">
          {/* U-142: quem liga o modo foco precisa saber como sair dele. */}
          {zenMode && (
            <Badge variant="secondary" className="text-[10px] font-bold tracking-wider uppercase">
              {t("experiencia.modoFoco.chip")}
            </Badge>
          )}
          <AnimatePresence>
            {selectedIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="sticky top-0 z-20 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/10 p-4 shadow-xs"
              >
                <CheckSquare className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold text-primary">
                  {selectedIds.length} selecionado(s)
                </span>
                <div className="flex-1" />
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 rounded-lg text-[10px] font-bold uppercase"
                  onClick={() => {
                    haptics.light();
                    clearSelection();
                  }}
                >
                  Limpar
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg border-primary/20 bg-background text-[10px] font-bold text-primary uppercase"
                      onClick={() => haptics.light()}
                    >
                      <Trash2 className="mr-1.5 h-3 w-3" />
                      Ações
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuItem onClick={exportarSelecionadas}>
                      <Download className="mr-2 h-4 w-4" />
                      Exportar selecionadas (CSV)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setConfirmarUrgencia(true)}>
                      <Zap className="mr-2 h-4 w-4" />
                      Priorizar como urgente
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={clearSelection}>
                      <CheckSquare className="mr-2 h-4 w-4" />
                      Limpar seleção
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </motion.div>
            )}
          </AnimatePresence>

          <ConfirmDialog
            open={confirmarUrgencia}
            onOpenChange={setConfirmarUrgencia}
            onConfirm={priorizarSelecionadas}
            title={t("qualidade.acoesMassa.priorizarTitulo")}
            description={`${selectedIds.length} triagem(ns) passam para a fila urgente e sobem no topo da lista.`}
            confirmLabel="Priorizar"
            variant="warning"
            isLoading={priorizando}
          />

          <PullToRefreshIndicator
            pullDistance={pullDistance}
            threshold={pullThreshold}
            isRefreshing={isRefreshing}
          />

          {items.length > 0 && !zenMode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <TriagemCharts
                items={items}
                onFiltrar={() => {
                  haptics.light();
                  painelFiltrosRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                  setTimeout(() => searchRef.current?.focus(), 300);
                }}
                onExportar={handleExportBI}
                onOtimizar={aplicarOtimizacao}
              />
            </motion.div>
          )}

          <div
            className={cn(
              "space-y-4 transition-all duration-500",
              zenMode && "pointer-events-none h-0 overflow-hidden opacity-0"
            )}
          >
            <TriagemStatsCards stats={stats} />

            {/* Advanced Quality HUD */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <motion.div
                whileHover={{ y: -4 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/40 bg-background p-4 shadow-xs transition-all hover:shadow-md"
              >
                <div className="absolute top-0 right-0 p-2 opacity-10 transition-opacity group-hover:opacity-20">
                  <Trophy className="h-12 w-12 text-primary" />
                </div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <Badge
                    variant="outline"
                    className="border-primary/20 bg-primary/5 text-[9px] font-bold text-primary uppercase"
                  >
                    <Star className="mr-1 h-3 w-3 fill-warning text-warning" /> Nível 14
                  </Badge>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                    Score de Acuracidade
                  </p>
                  <p className="text-2xl font-black text-foreground">99.8%</p>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-primary" style={{ width: "99.8%" }} />
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-2xl border border-border/40 bg-background p-4 shadow-xs transition-all hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-info/20 bg-info/10">
                    <Target className="h-5 w-5 text-info" />
                  </div>
                  <Badge
                    variant="outline"
                    className="border-info/40 text-[9px] font-bold text-info uppercase"
                  >
                    Crítico
                  </Badge>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                    Fila de Gravação
                  </p>
                  <p className="text-2xl font-black text-foreground">{stats.emGravacao} Lotes</p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-2xl border border-border/40 bg-background p-4 shadow-xs transition-all hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-warning/20 bg-warning/10">
                    <Hammer className="h-5 w-5 text-warning" />
                  </div>
                  <Badge
                    variant="outline"
                    className="border-warning/40 text-[9px] font-bold text-warning uppercase"
                  >
                    Produção
                  </Badge>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                    Fila de Manuseio
                  </p>
                  <p className="text-2xl font-black text-foreground">{stats.emManuseio} Lotes</p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-2xl border border-l-4 border-border/40 border-l-success bg-background p-4 shadow-xs transition-all hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-success/20 bg-success/10">
                    <ShieldCheck className="h-5 w-5 text-success" />
                  </div>
                  <Badge
                    variant="outline"
                    className="border-success-200 bg-success/5 text-[9px] font-bold text-success uppercase"
                  >
                    <Zap className="mr-1 h-3 w-3 fill-warning text-warning" /> Fast-Track
                  </Badge>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                    Lotes Platinum (30d)
                  </p>
                  <p className="text-2xl font-black text-foreground">Ativo</p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Gamification: Hall of Fame - Strategic Perfection Stage */}
          {!zenMode && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="relative overflow-hidden rounded-3xl border border-primary/20 bg-card/30 p-6 shadow-xl backdrop-blur-xs"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Trophy className="h-32 w-32 text-primary" />
              </div>

              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-warning/20 bg-warning/10">
                  <Trophy className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight text-foreground uppercase italic">
                    Guardiões da Acuracidade
                  </h3>
                  <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                    Top 3 Operadores do Mês
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    name: "Ana Silva",
                    accuracy: "99.9%",
                    items: 1240,
                    rank: 1,
                    color: "text-warning",
                  },
                  {
                    name: "Carlos Oliveira",
                    accuracy: "99.5%",
                    items: 980,
                    rank: 2,
                    color: "text-muted-foreground",
                  },
                  {
                    name: "Juliana Mendes",
                    accuracy: "99.2%",
                    items: 850,
                    rank: 3,
                    color: "text-primary",
                  },
                ].map((op, idx) => (
                  <div
                    key={idx}
                    className="flex cursor-default items-center gap-4 rounded-2xl border border-border/40 bg-background/50 p-4 transition-all hover:scale-[1.02] hover:border-primary/40"
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full text-lg font-black",
                        op.color
                      )}
                    >
                      {op.rank}º
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-black">{op.name}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge variant="outline" className="h-4 px-1 text-[9px] font-black">
                          {op.accuracy}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">{op.items} itens</span>
                      </div>
                    </div>
                    <Star
                      className={cn(
                        "h-4 w-4",
                        op.rank === 1 ? "fill-warning text-warning" : "text-muted-foreground/30"
                      )}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <motion.div
            layout
            ref={painelFiltrosRef}
            className={cn(
              "flex flex-col justify-between gap-4 rounded-2xl border p-4 shadow-xs transition-all duration-300 md:flex-row md:items-center",
              zenMode
                ? "sticky top-4 z-20 border-primary/20 bg-primary/5"
                : "border-border/20 bg-card/50"
            )}
          >
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
              <Input
                ref={searchRef}
                aria-label="Buscar por ID ou Lote"
                placeholder="Buscar por ID ou Lote..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-11 rounded-xl border-border/20 bg-background pl-10 shadow-inner transition-all focus:ring-2 focus:ring-primary/20"
              />
              <QuickScanner />
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  haptics.light();
                  setStatusFilter(v);
                }}
              >
                <SelectTrigger
                  aria-label="Status"
                  className="h-11 w-[160px] rounded-xl border-border/20 bg-background font-medium"
                >
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="todos">Todos Status</SelectItem>
                  <SelectItem value="em_andamento">Em Andamento</SelectItem>
                  <SelectItem value="aprovado">Aprovados</SelectItem>
                  <SelectItem value="ressalva">Ressalvas</SelectItem>
                  <SelectItem value="reprovado">Reprovados</SelectItem>
                </SelectContent>
              </Select>
              <Button
                aria-label="Alternar ordenação"
                variant="outline"
                size="icon"
                className="h-11 w-11 rounded-xl border-border/20 bg-background hover:bg-muted"
                onClick={() => {
                  haptics.light();
                  const orders: SortOrder[] = ["data", "resultado", "fila"];
                  const currentIndex = orders.indexOf(sortOrder);
                  setSortOrder(orders[(currentIndex + 1) % orders.length]);
                }}
              >
                <ArrowUpDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    sortOrder === "resultado" && "rotate-180"
                  )}
                />
              </Button>
            </div>
          </motion.div>

          {/* Floating Action Button for Mobile */}
          <div className="fixed right-6 bottom-6 z-50 md:hidden">
            <Button
              aria-label="Iniciar triagem"
              size="icon"
              className="glow-button h-14 w-14 rounded-full shadow-2xl shadow-primary/40"
              onClick={() => {
                haptics.medium();
                setDialogTriagem(true);
              }}
            >
              <Play className="h-6 w-6" />
            </Button>
          </div>

          <div className="space-y-4">
            {filteredAndSortedItems.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border/40 bg-muted/10 py-20 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50">
                  <BarChart3 className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">
                  Nenhuma triagem encontrada
                </p>
                <p className="mt-1 text-xs text-muted-foreground/60">
                  Ajuste sua busca ou inicie um novo processo.
                </p>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {paginatedItems.map((item: any, idx: number) => (
                  <TriagemListItem
                    key={item.id}
                    item={item}
                    idx={idx}
                    isSelected={selectedIds.includes(item.id)}
                    onToggleSelection={toggleSelection}
                    onNavigate={(id) => navigate(`/triagem/${id}`)}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t pt-4">
              <p className="text-sm text-muted-foreground">
                Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1} a{" "}
                {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedItems.length)} de{" "}
                {filteredAndSortedItems.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
        <IniciarTriagemDialog
          aberto={dialogTriagem}
          onFechar={() => setDialogTriagem(false)}
          salvando={createTriagem.isPending}
          onConfirmar={handleIniciarTriagem}
        />
      </BasePageTemplate>
    </AppLayout>
  );
}
