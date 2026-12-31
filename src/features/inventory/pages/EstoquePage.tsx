import { EstoqueCharts } from "@/components/charts/WMSModuleCharts";
import { SEO } from "@/components/common/SEO";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useAuditLog } from "@/hooks/useAuditLog";
import { GeradorEtiquetas } from "@/components/etiquetas/GeradorEtiquetas";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  QrCode,
  Warehouse,
  Search,
  X,
  Layers,
  Package,
  Box,
  Plus,
  Lock,
  Unlock,
  CheckSquare,
  AlertTriangle,
  MapPin,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useEstoque } from "../hooks/useEstoque";
import { type PosicaoEstoque, type StatusPosicao } from "@/types/inventory";
import { EstoqueVirtualList } from "../components/estoque-page/EstoqueVirtualList";
import { toast } from "sonner";
import { NovaPosicaoDialog } from "../components/NovaPosicaoDialog";
import { PosicaoDetalhesDialog } from "../components/PosicaoDetalhesDialog";
import { EstoqueStatsCards } from "../components/EstoqueStatsCards";
import { EstoqueFilterSheet } from "../components/EstoqueFilterSheet";
import { FiltrosSalvosEstoque } from "../components/FiltrosSalvosEstoque";
import { BaixarContagem } from "../components/BaixarContagem";
import type { FiltrosEstoque } from "../lib/filtrosEstoque";
import { EstoqueMapaTab } from "../components/EstoqueMapaTab";
import { AlertaPerdaLogistica } from "../components/AlertaPerdaLogistica";
import { MapaCalorOcupacao } from "../components/MapaCalorOcupacao";
import { differenceInDays } from "date-fns";
import { ArrowRight, History } from "lucide-react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";
import { BasePageTemplate } from "@/components/templates/BasePageTemplate";
import { RouteLoadingFallback } from "@/components/common/RouteLoadingFallback";
import { EmptyState, emptyStates } from "@/components/common/EmptyState";
import { haptics } from "@/utils/haptics";
import { DataImporter } from "@/components/DataImporter";
import { produtoEstoqueSchema, type ProdutoPlanilha } from "@/lib/wmsSchemas";
import { importarProdutosDoEstoque } from "@/lib/importacao/produtosDoEstoque";
import { useAuth } from "@/contexts/AuthContext";
import { exportRowsToCSV } from "@/lib/export";
import { Download, Tag, Upload } from "lucide-react";

export default function EstoquePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { posicoes, loading, error, getEstatisticas, refetch, updatePosicao } = useEstoque({
    enableRealtime: true,
  });
  const { log } = useAuditLog();
  const { user } = useAuth();
  const safePositions = useMemo(() => posicoes ?? [], [posicoes]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const toggleSelection = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const clearSelection = () => setSelectedIds([]);

  const handleImport = async (importados: ProdutoPlanilha[], numeros: number[]) => {
    if (!user) throw new Error(t("importador.semSessao"));
    const resumo = await importarProdutosDoEstoque(importados, numeros, user.id, t);
    handleRefresh();
    return resumo;
  };

  const handleExport = () => {
    if (safePositions.length === 0) {
      toast.warning("Nenhuma posicao para exportar");
      return;
    }
    const headers = [
      "Codigo",
      "Rua",
      "Nivel",
      "Box",
      "Tipo",
      "Status",
      "Produto",
      "SKU",
      "Lote",
      "Qtd",
    ];
    const rows = safePositions.flatMap((p: PosicaoEstoque) => {
      const saldos = p.saldos ?? [];
      // Posicao vazia ainda precisa aparecer: sem saldo, uma linha em branco.
      if (saldos.length === 0) {
        return [
          [
            p.codigo,
            p.porta_palete ?? "",
            p.nivel ?? "",
            p.box ?? "",
            p.tipo,
            p.status,
            "",
            "",
            "",
            0,
          ],
        ];
      }
      return saldos.map((s) => [
        p.codigo,
        p.porta_palete ?? "",
        p.nivel ?? "",
        p.box ?? "",
        p.tipo,
        p.status,
        s.produto?.nome ?? "",
        s.produto?.sku ?? "",
        s.lote?.numero_lote ?? "",
        s.quantidade,
      ]);
    });
    exportRowsToCSV(headers, rows, `estoque_${new Date().toISOString().split("T")[0]}`);
  };

  const handleBulkUpdate = async (status: StatusPosicao) => {
    if (updatePosicao.isPending || selectedIds.length === 0) return;
    try {
      await updatePosicao.mutateAsync({ ids: selectedIds, status });
      log.custom("update", "estoque", {
        detalhes: `Atualização em massa para ${status} de ${selectedIds.length} posições`,
        ids: selectedIds,
      });
      clearSelection();
    } catch (error) {
      toast.error("Erro ao realizar atualização em massa");
    }
  };

  const [activeTab, setActiveTab] = useState("mapa");
  const [selectedPosition, setSelectedPosition] = useState<PosicaoEstoque | null>(null);
  const [zoom, setZoom] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [novaPosicaoAberta, setNovaPosicaoAberta] = useState(false);
  const [showEtiquetas, setShowEtiquetas] = useState(false);

  const etiquetaData = selectedPosition
    ? {
        pedido: selectedPosition.codigo || "N/A",
        produto: "Posição de Estoque",
        lote: selectedPosition.id || "",
        fornecedor: "ESTOKI",
        totalVolumes: 1,
        qtdPorVolume: 1,
        dataRecebimento: new Date(),
      }
    : null;

  const { ruas, niveis } = useMemo(() => {
    const ppPositions = safePositions.filter((p: PosicaoEstoque) => p.tipo === "porta_palete");
    const ruasSet = new Set<string>();
    const niveisSet = new Set<string>();
    ppPositions.forEach((p: PosicaoEstoque) => {
      if (p.porta_palete) ruasSet.add(p.porta_palete);
      if (p.nivel) niveisSet.add(p.nivel);
    });
    return { ruas: Array.from(ruasSet).sort(), niveis: Array.from(niveisSet).sort() };
  }, [safePositions]);

  const [searchParams] = useSearchParams();
  const posicaoParam = searchParams.get("posicao") ?? "";
  const [filters, setFilters] = useState<FiltrosEstoque>({
    status: ["livre", "ocupado", "reservado", "bloqueado"],
    ruas: [],
    niveis: [],
    search: searchParams.get("posicao") ?? searchParams.get("sku") ?? "",
  });

  // Scanner -> /estoque?posicao=X com a pagina ja montada mantinha o filtro antigo.
  useEffect(() => {
    if (!posicaoParam) return;
    setFilters((prev) => (prev.search === posicaoParam ? prev : { ...prev, search: posicaoParam }));
  }, [posicaoParam]);

  // Initialize filters when streets/levels are loaded
  const [initialized, setInitialized] = useState(false);
  useEffect(() => {
    if (!initialized && (ruas.length > 0 || niveis.length > 0)) {
      setFilters((prev) => ({
        ...prev,
        ruas: prev.ruas.length === 0 ? ruas : prev.ruas,
        niveis: prev.niveis.length === 0 ? niveis : prev.niveis,
      }));
      setInitialized(true);
    }
  }, [ruas, niveis, initialized]);

  const ppPositions = useMemo(
    () => safePositions.filter((p: PosicaoEstoque) => p.tipo === "porta_palete"),
    [safePositions]
  );
  const boxPositions = useMemo(
    () => safePositions.filter((p: PosicaoEstoque) => p.tipo === "box"),
    [safePositions]
  );

  const stats = useMemo(
    () => ({
      ppStats: {
        ocupados: ppPositions.filter((p: PosicaoEstoque) => p.status === "ocupado").length,
        livres: ppPositions.filter((p: PosicaoEstoque) => p.status === "livre").length,
        reservados: ppPositions.filter((p: PosicaoEstoque) => p.status === "reservado").length,
        bloqueados: ppPositions.filter((p: PosicaoEstoque) => p.status === "bloqueado").length,
        total: ppPositions.length,
      },
      boxStats: {
        ocupados: boxPositions.filter((p: PosicaoEstoque) => p.status === "ocupado").length,
        livres: boxPositions.filter((p: PosicaoEstoque) => p.status === "livre").length,
        total: boxPositions.length,
      },
      ocupacaoTotal: Math.round(getEstatisticas().taxaOcupacao),
    }),
    [getEstatisticas, ppPositions, boxPositions]
  );

  const filteredPositions = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    return ppPositions.filter((p: PosicaoEstoque) => {
      if (filters.status.length > 0 && !filters.status.includes(p.status as StatusPosicao))
        return false;
      if (p.porta_palete && filters.ruas.length > 0 && !filters.ruas.includes(p.porta_palete))
        return false;
      if (p.nivel && filters.niveis.length > 0 && !filters.niveis.includes(p.nivel)) return false;

      if (search) {
        const matchCodigo = p.codigo?.toLowerCase().includes(search);
        const matchRua = p.porta_palete?.toLowerCase().includes(search);
        const matchNivel = p.nivel?.toLowerCase().includes(search);
        const matchZona = p.zona?.toLowerCase().includes(search);
        const matchProduto = p.saldos?.some(
          (s: any) =>
            s.produto?.nome?.toLowerCase().includes(search) ||
            s.produto?.sku?.toLowerCase().includes(search)
        );
        return matchCodigo || matchRua || matchNivel || matchZona || matchProduto;
      }
      return true;
    });
  }, [ppPositions, filters]);

  // F384: o filtro de ocupadas rodava duas vezes por render e devolvia array com
  // identidade nova — o virtualizador remedia a lista a cada render do pai.
  const posicoesOcupadas = useMemo(
    () => filteredPositions.filter((p: PosicaoEstoque) => p.status === "ocupado"),
    [filteredPositions]
  );

  const selecionarPosicao = useCallback((p: PosicaoEstoque) => {
    haptics.light();
    setSelectedPosition(p);
  }, []);

  const activeFiltersCount =
    4 -
    filters.status.length +
    (ruas.length - filters.ruas.length) +
    (niveis.length - filters.niveis.length);

  const toggleFilter = (type: keyof FiltrosEstoque, value: string | StatusPosicao) => {
    setFilters((prev) => {
      const arr = prev[type] as (string | StatusPosicao)[];
      return arr.includes(value)
        ? { ...prev, [type]: arr.filter((v) => v !== value) }
        : { ...prev, [type]: [...arr, value] };
    });
  };

  const resetFilters = () =>
    setFilters({
      status: ["livre", "ocupado", "reservado", "bloqueado"],
      ruas,
      niveis,
      search: "",
    });

  const statusConfig: Record<StatusPosicao, { bg: string; border: string }> = {
    livre: { bg: "bg-muted/50", border: "border-dashed border-border" },
    ocupado: { bg: "bg-success/20", border: "border-success" },
    reservado: { bg: "bg-warning/20", border: "border-warning" },
    bloqueado: { bg: "bg-destructive/20", border: "border-destructive" },
  };

  const handleRefresh = useCallback(() => {
    haptics.light();
    refetch();
  }, [refetch]);

  if (loading)
    return (
      <AppLayout showBack>
        <RouteLoadingFallback type="estoque" />
      </AppLayout>
    );

  if (error)
    return (
      <AppLayout showBack>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="text-xl font-bold">Erro ao carregar estoque</h2>
          <p className="max-w-md text-muted-foreground">
            {error instanceof Error ? error.message : "Erro desconhecido"}
          </p>
          <Button onClick={handleRefresh} variant="outline" className="h-11 rounded-xl px-8">
            Tentar novamente
          </Button>
        </div>
      </AppLayout>
    );

  if (safePositions.length === 0)
    return (
      <AppLayout showBack>
        <BasePageTemplate title="Estoque" description="Visão geral e gestão física do armazém.">
          <div className="flex min-h-[50vh] items-center justify-center">
            <EmptyState
              {...emptyStates.estoque}
              action={{
                label: "Cadastrar Posições",
                onClick: () => {
                  haptics.medium();
                  setNovaPosicaoAberta(true);
                },
                icon: Plus,
              }}
            >
              {/* V003: o dialog era aberto so pelo trigger oculto do wrapper, entao
                  o botao visivel nao tinha efeito. Agora o dialogo e controlado. */}
              <NovaPosicaoDialog
                open={novaPosicaoAberta}
                onOpenChange={setNovaPosicaoAberta}
                onSuccess={handleRefresh}
              />
            </EmptyState>
          </div>
        </BasePageTemplate>
      </AppLayout>
    );

  return (
    <AppLayout showBack>
      <SEO
        title="Estoque"
        description="Gestão de posições, ocupação e movimentação de estoque."
        path="/estoque"
      />

      <BasePageTemplate
        title="Estoque"
        description="Visão geral e gestão física do armazém, ruas e posições."
        headerActions={
          <div className="flex gap-2">
            <DataImporter
              schema={produtoEstoqueSchema}
              onImport={handleImport}
              entityName="Produtos"
              modelo={{
                arquivo: "produtos_estoque",
                colunas: [
                  "sku",
                  "nome",
                  "descricao",
                  "unidade",
                  "quantidade",
                  "localizacao",
                  "lote",
                ],
                exemplo: {
                  sku: "SKU-001",
                  nome: "Caneca 300 ml",
                  unidade: "UN",
                  quantidade: 100,
                  localizacao: "A-01-01",
                },
              }}
              trigger={
                <Button
                  size="sm"
                  variant="outline"
                  className="h-10 gap-2 rounded-xl border-border/40"
                >
                  <Upload className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only sm:inline">{t("common.import")}</span>
                </Button>
              }
            />
            <Button
              size="sm"
              variant="outline"
              className="h-10 gap-2 rounded-xl border-border/40"
              onClick={handleExport}
              disabled={safePositions.length === 0}
            >
              <Download className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:inline">{t("common.export")}</span>
            </Button>
            <NovaPosicaoDialog onSuccess={handleRefresh}>
              <Button
                size="sm"
                variant="default"
                className="glow-button h-10 gap-2 rounded-xl shadow-primary/20"
              >
                <Plus className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only sm:inline">Nova Posição</span>
              </Button>
            </NovaPosicaoDialog>
            <Button
              size="sm"
              variant="outline"
              className="h-10 gap-2 rounded-xl border-border/40"
              onClick={() => {
                haptics.light();
                setShowEtiquetas(true);
              }}
              disabled={!etiquetaData}
              title={etiquetaData ? undefined : t("common.selectPositionForLabel")}
            >
              <Tag className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:inline">{t("common.label")}</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-10 gap-2 rounded-xl border-border/40 transition-all hover:bg-primary/5"
              onClick={() => {
                haptics.light();
                navigate("/scanner");
              }}
            >
              <QrCode className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:inline">Scan</span>
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          <AnimatePresence>
            {selectedIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/10 p-4 shadow-xs"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20">
                  <CheckSquare className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm font-bold text-primary">
                  {selectedIds.length} selecionado(s)
                </span>
                <div className="flex-1" />
                <div className="flex flex-wrap gap-1.5">
                  <BaixarContagem
                    posicoes={safePositions.filter((p) => selectedIds.includes(p.id))}
                  />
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
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg bg-background text-[10px] font-bold uppercase"
                    disabled={updatePosicao.isPending}
                    onClick={() => {
                      haptics.medium();
                      handleBulkUpdate("bloqueado");
                    }}
                  >
                    <Lock className="mr-1.5 h-3 w-3" />
                    Bloquear
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg bg-background text-[10px] font-bold uppercase"
                    disabled={updatePosicao.isPending}
                    onClick={() => {
                      haptics.medium();
                      handleBulkUpdate("livre");
                    }}
                  >
                    <Unlock className="mr-1.5 h-3 w-3" />
                    Liberar
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <EstoqueStatsCards stats={stats} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <AlertaPerdaLogistica />
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <EstoqueCharts posicoes={safePositions} />
              </motion.div>
            </div>
            <div className="lg:col-span-1">
              <MapaCalorOcupacao posicoes={safePositions} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-48 flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Buscar posição, SKU, Rua"
                type="text"
                placeholder="Buscar posição, SKU, Rua..."
                className="h-11 rounded-xl bg-card/50 pl-10 shadow-xs transition-all focus:bg-card focus:ring-2 focus:ring-primary/20"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              />
              {filters.search && (
                <button
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 transition-colors hover:bg-muted"
                  onClick={() => {
                    haptics.light();
                    setFilters((prev) => ({ ...prev, search: "" }));
                  }}
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              className={cn(
                "h-11 gap-2 rounded-xl border-border/20 bg-card/50 px-4 transition-all hover:bg-card",
                activeFiltersCount > 0 && "border-primary/50 bg-primary/5 text-primary"
              )}
              onClick={() => {
                haptics.light();
                setShowFilters(true);
              }}
            >
              <Layers className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:inline">Filtros</span>
              {activeFiltersCount > 0 && (
                <Badge
                  variant="default"
                  className="ml-1 h-5 min-w-[20px] rounded-full px-1 text-[10px] font-bold"
                >
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
            <FiltrosSalvosEstoque
              filtros={filters}
              ruas={ruas}
              niveis={niveis}
              aplicarPadrao={!posicaoParam && !searchParams.get("sku")}
              onAplicar={setFilters}
            />
            <EstoqueFilterSheet
              open={showFilters}
              onOpenChange={setShowFilters}
              filters={filters}
              ruas={ruas}
              niveis={niveis}
              activeFiltersCount={activeFiltersCount}
              onToggleFilter={toggleFilter}
              onReset={resetFilters}
            />
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              haptics.light();
              setActiveTab(v);
            }}
            className="w-full"
          >
            <TabsList className="flex h-12 w-full rounded-2xl bg-muted/30 p-1 sm:grid sm:grid-cols-3">
              <TabsTrigger
                value="mapa"
                className="gap-2 rounded-xl text-xs font-bold tracking-tighter uppercase"
              >
                <Warehouse className="h-4 w-4" />
                Mapa
              </TabsTrigger>
              <TabsTrigger
                value="boxes"
                className="gap-2 rounded-xl text-xs font-bold tracking-tighter uppercase"
              >
                <Box className="h-4 w-4" />
                Boxes ({boxPositions.length})
              </TabsTrigger>
              <TabsTrigger
                value="lista"
                className="gap-2 rounded-xl text-xs font-bold tracking-tighter uppercase"
              >
                <Layers className="h-4 w-4" />
                Lista Ocupada
              </TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent value="mapa" className="focus-visible:outline-hidden">
                <EstoqueMapaTab
                  filteredPositions={filteredPositions}
                  ruas={filters.ruas}
                  zoom={zoom}
                  onZoomChange={setZoom}
                  onSelectPosition={(p) => {
                    haptics.light();
                    setSelectedPosition(p);
                  }}
                />
              </TabsContent>

              <TabsContent value="boxes" className="space-y-4 focus-visible:outline-hidden">
                {boxPositions.length === 0 ? (
                  <EmptyState
                    variant="compact"
                    icon={Box}
                    title="Nenhum box disponível"
                    description="Não foram encontrados boxes configurados nesta unidade."
                    className="rounded-3xl border border-dashed border-border/50 bg-card/30"
                  />
                ) : (
                  <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
                    {boxPositions.map((box: PosicaoEstoque) => (
                      <button
                        key={box.id}
                        onClick={() => {
                          haptics.light();
                          setSelectedPosition(box);
                        }}
                        className={cn(
                          "flex aspect-square flex-col items-center justify-center rounded-2xl border-2 shadow-xs transition-all hover:scale-105 active:scale-95",
                          statusConfig[box.status as StatusPosicao].bg,
                          statusConfig[box.status as StatusPosicao].border,
                          "hover:ring-4 hover:ring-primary/20"
                        )}
                      >
                        <span className="text-lg font-black tracking-tighter">
                          {box.box || box.codigo}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="lista" className="min-h-0 flex-1 focus-visible:outline-hidden">
                {posicoesOcupadas.length === 0 ? (
                  <EmptyState
                    variant="compact"
                    icon={Package}
                    title="Nenhuma posição ocupada"
                    description="Não há itens armazenados que correspondam aos filtros atuais."
                    className="rounded-3xl border border-dashed border-border/50 bg-card/30"
                  />
                ) : (
                  <EstoqueVirtualList
                    positions={posicoesOcupadas}
                    className="min-h-[400px]"
                    onSelect={selecionarPosicao}
                    selectedIds={selectedIds}
                    onToggleSelection={toggleSelection}
                  />
                )}
              </TabsContent>
            </div>
          </Tabs>

          <PosicaoDetalhesDialog
            position={selectedPosition}
            onClose={() => setSelectedPosition(null)}
          />
          {etiquetaData && (
            <GeradorEtiquetas
              open={showEtiquetas}
              onOpenChange={setShowEtiquetas}
              data={etiquetaData}
            />
          )}
        </div>
      </BasePageTemplate>
    </AppLayout>
  );
}
