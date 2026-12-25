import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { SEO } from "@/components/common/SEO";
import { exportRowsToCSV } from "@/lib/export";
import { gerarEtiquetasPosicao } from "@/lib/etiquetasPosicao";

import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useEstoque } from "@/features/inventory/hooks/useEstoque";
import { ErrorState } from "@/components/common/AsyncStates";
import type { PosicaoEstoque, StatusPosicao } from "@/types/inventory";
import { NovaPosicaoDialog } from "@/features/inventory/components/NovaPosicaoDialog";
import { PosicaoDetalhesDialog } from "@/features/inventory/components/PosicaoDetalhesDialog";
import { ProgressRing } from "@/components/dashboard/ProgressRing";
import { toast } from "sonner";
import {
  MapPin,
  Search,
  Plus,
  Filter,
  Warehouse,
  Package,
  Box,
  X,
  Download,
  CheckSquare,
  Lock,
  Unlock,
  Printer,
  PieChart,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const statusLabels: Record<
  StatusPosicao,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  livre: { label: "Livre", variant: "outline" },
  ocupado: { label: "Ocupado", variant: "default" },
  reservado: { label: "Reservado", variant: "secondary" },
  bloqueado: { label: "Bloqueado", variant: "destructive" },
};

export default function PosicoesPage() {
  const {
    posicoes: rawPosicoes,
    loading,
    error,
    updatePosicao,
    deletePosicao,
    getEstatisticas,
    refetch,
  } = useEstoque();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const clearSelection = () => setSelectedIds([]);

  const [excluirId, setExcluirId] = useState<string | null>(null);
  const codigoDaExclusao = useMemo(
    () => (rawPosicoes ?? []).find((p) => p.id === excluirId)?.codigo,
    [rawPosicoes, excluirId]
  );

  // E-144: posição com saldo é recusada pelo serviço com a frase pronta para o operador.
  const confirmarExclusao = async () => {
    if (!excluirId) return;
    try {
      await deletePosicao.mutateAsync(excluirId);
      clearSelection();
    } catch {
      // o toast de erro é do hook
    } finally {
      setExcluirId(null);
    }
  };

  // E-141: bloquear/liberar altera o endereçamento de um lote inteiro e nao tem desfazer.
  // O clique agora abre confirmacao dizendo quantas posicoes e quantas tem saldo — as com
  // saldo sao recusadas pelo servico na hora de liberar, e o operador precisa saber antes.
  const [statusPendente, setStatusPendente] = useState<StatusPosicao | null>(null);
  const pedirBulkUpdate = (status: StatusPosicao) => {
    if (updatePosicao.isPending || selectedIds.length === 0) return;
    setStatusPendente(status);
  };
  const confirmarBulkUpdate = async () => {
    const status = statusPendente;
    if (!status) return;
    try {
      await updatePosicao.mutateAsync({ ids: selectedIds, status });
      clearSelection();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar as posições");
    } finally {
      setStatusPendente(null);
    }
  };
  const selecionadas = useMemo(
    () => (rawPosicoes ?? []).filter((p) => selectedIds.includes(p.id)),
    [rawPosicoes, selectedIds]
  );
  const comSaldo = useMemo(
    () => selecionadas.filter((p) => (p.saldos ?? []).some((s) => Number(s.quantidade) > 0)).length,
    [selecionadas]
  );

  const handleExportEtiquetas = async () => {
    if (selectedIds.length === 0) return;
    const alvo = filtered.filter((p) => selectedIds.includes(p.id));
    try {
      const total = await gerarEtiquetasPosicao(alvo);
      toast.success(`${total} etiqueta(s) gerada(s)`);
      clearSelection();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao gerar as etiquetas");
    }
  };

  const handleExport = () => {
    toast.info("Exportando dados...");
    const headers = ["Codigo", "Tipo", "Status", "Zona", "Secao", "Nivel"];
    const rows = filtered.map((p) => [
      p.codigo,
      p.tipo,
      p.status,
      p.zona || "",
      p.secao || "",
      p.nivel || "",
    ]);
    exportRowsToCSV(headers, rows, `posicoes_estoki_${new Date().toISOString().split("T")[0]}`);
  };

  const posicoes = rawPosicoes || [];
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [tipoFilter, setTipoFilter] = useState<string>("todos");
  const [selectedPosicao, setSelectedPosicao] = useState<PosicaoEstoque | null>(null);
  // A busca global manda ?posicao=<id>; abre os detalhes da posicao encontrada.
  const [searchParams] = useSearchParams();
  const posicaoParam = searchParams.get("posicao");
  useEffect(() => {
    if (!posicaoParam) return;
    const alvo = posicoes.find((p) => p.id === posicaoParam);
    if (alvo) setSelectedPosicao(alvo);
  }, [posicaoParam, posicoes]);

  const filtered = useMemo(() => {
    return (Array.isArray(posicoes) ? posicoes : []).filter((p) => {
      const matchSearch = !search || p.codigo.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "todos" || p.status === statusFilter;
      const matchTipo = tipoFilter === "todos" || p.tipo === tipoFilter;
      return matchSearch && matchStatus && matchTipo;
    });
  }, [posicoes, search, statusFilter, tipoFilter]);

  const stats = useMemo(() => getEstatisticas(), [getEstatisticas]);

  if (error) {
    return (
      <AppLayout title="Posições de Estoque" showBack>
        <PageTransition>
          <ErrorState message="Não foi possível carregar as posições." onRetry={() => refetch()} />
        </PageTransition>
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout title="Posições de Estoque" showBack>
        <PageTransition>
          <div className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </PageTransition>
      </AppLayout>
    );
  }

  return (
    <>
      <SEO
        title="Posições de Estoque"
        path="/posicoes"
        description="Mapa 3D de posições, ocupação e status dos endereços do armazém."
      />
      <AppLayout
        title="Posições de Estoque"
        showBack
        rightAction={
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={handleExport}
              title="Exportar CSV"
            >
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </Button>
            <NovaPosicaoDialog onSuccess={refetch}>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                <span>Nova Posição</span>
              </Button>
            </NovaPosicaoDialog>
          </div>
        }
      >
        <PageTransition>
          <div className="space-y-4 p-4">
            {selectedIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="sticky top-0 z-10 flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 p-3"
              >
                <CheckSquare className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{selectedIds.length} selecionado(s)</span>
                <div className="flex-1" />
                <Button size="sm" variant="ghost" onClick={clearSelection}>
                  Limpar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={handleExportEtiquetas}
                >
                  <Printer className="h-3 w-3" />
                  Etiquetas
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  disabled={updatePosicao.isPending}
                  onClick={() => pedirBulkUpdate("bloqueado")}
                >
                  <Lock className="h-3 w-3" />
                  Bloquear
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  disabled={updatePosicao.isPending}
                  onClick={() => pedirBulkUpdate("livre")}
                >
                  <Unlock className="h-3 w-3" />
                  Liberar
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="gap-1"
                  disabled={selectedIds.length !== 1 || deletePosicao.isPending}
                  title="Selecione uma posição para excluir"
                  onClick={() => setExcluirId(selectedIds[0])}
                >
                  <Trash2 className="h-3 w-3" />
                  Excluir
                </Button>
              </motion.div>
            )}
            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 gap-3 md:grid-cols-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <ProgressRing
                    value={Math.round(stats.taxaOcupacao)}
                    size={60}
                    strokeWidth={5}
                    variant={
                      stats.taxaOcupacao > 90
                        ? "danger"
                        : stats.taxaOcupacao > 70
                          ? "warning"
                          : "success"
                    }
                  />
                  <div>
                    <p className="text-2xl font-bold">{Math.round(stats.taxaOcupacao)}%</p>
                    <p className="text-xs text-muted-foreground">Ocupação</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <Warehouse className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.total}</p>
                      <p className="text-xs text-muted-foreground">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-success/10 p-2">
                      <Package className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-success">{stats.ocupados}</p>
                      <p className="text-xs text-muted-foreground">Ocupadas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Box className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.livres}</p>
                      <p className="text-xs text-muted-foreground">Livres</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-0 flex-1 sm:min-w-[200px]">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Buscar posição"
                  placeholder="Buscar posição..."
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    className="absolute top-1/2 right-3 -translate-y-1/2"
                    onClick={() => setSearch("")}
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger aria-label="Status" className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  {Object.entries(statusLabels).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>
                      {cfg.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={tipoFilter} onValueChange={setTipoFilter}>
                <SelectTrigger aria-label="Tipo" className="w-[140px]">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="porta_palete">Porta Palete</SelectItem>
                  <SelectItem value="box">Box</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Position List */}
            <div className="space-y-2">
              {filtered.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <MapPin className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground">Nenhuma posição encontrada</p>
                  </CardContent>
                </Card>
              ) : (
                <AnimatePresence>
                  {filtered.map((pos, index) => {
                    const cfg = statusLabels[pos.status as keyof typeof statusLabels];
                    return (
                      <motion.div
                        key={pos.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.02 }}
                      >
                        <Card
                          className={cn(
                            "relative cursor-pointer overflow-hidden transition-colors hover:border-primary/50",
                            selectedIds.includes(pos.id) && "border-primary bg-primary/5"
                          )}
                          onClick={() => setSelectedPosicao(pos)}
                        >
                          {selectedIds.includes(pos.id) && (
                            <div className="absolute top-0 bottom-0 left-0 w-1 bg-primary" />
                          )}
                          <CardContent className="flex items-center justify-between p-3">
                            <div
                              className="mr-2 flex items-center gap-2"
                              /* so impede que o clique no checkbox abra o detalhe do Card */
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(pos.id)}
<<<<<<< HEAD
                                /* F157: o onChange era um no-op, entao a selecao em massa so
                                   funcionava clicando no div em volta — teclado e leitor de tela
                                   nao alcancavam. O handler passa a ser do proprio checkbox. */
                                onChange={() => toggleSelection(pos.id)}
                                aria-label={`Selecionar posicao ${pos.codigo ?? pos.id}`}
=======
                                onChange={() => {}}
                                aria-label={`Selecionar posição ${pos.codigo ?? pos.id}`}
>>>>>>> 93bd5bb3f (feat(tarefas): adota o kit promo-tarefas 0.19.33 na rota de convivência (E077))
                                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                              />
                            </div>
                            <div className="flex items-center gap-3">
                              <div
                                className={cn(
                                  "h-3 w-3 rounded-full",
                                  pos.status === "livre"
                                    ? "bg-muted-foreground/30"
                                    : pos.status === "ocupado"
                                      ? "bg-success"
                                      : pos.status === "reservado"
                                        ? "bg-warning"
                                        : "bg-destructive"
                                )}
                              />
                              <div>
                                <p className="font-medium">{pos.codigo}</p>
                                <p className="text-xs text-muted-foreground">
                                  {pos.tipo === "porta_palete" ? "Porta Palete" : "Box"}{" "}
                                  {pos.zona ? `• Zona ${pos.zona}` : ""}
                                </p>
                              </div>
                            </div>
                            <Badge variant={cfg.variant}>{cfg.label}</Badge>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>
        </PageTransition>

        <AlertDialog
          open={excluirId !== null}
          onOpenChange={(aberto) => {
            if (!aberto) setExcluirId(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir posição?</AlertDialogTitle>
              <AlertDialogDescription>
                {codigoDaExclusao
                  ? `A posição ${codigoDaExclusao} será removida do cadastro do armazém. Posições com saldo são recusadas.`
                  : "A posição será removida do cadastro do armazém."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={confirmarExclusao}>Excluir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <ConfirmDialog
          open={statusPendente !== null}
          onOpenChange={(aberto) => {
            if (!aberto) setStatusPendente(null);
          }}
          onConfirm={confirmarBulkUpdate}
          isLoading={updatePosicao.isPending}
          variant={statusPendente === "livre" && comSaldo > 0 ? "warning" : "default"}
          confirmLabel={statusPendente === "bloqueado" ? "Bloquear" : "Liberar"}
          title={`${statusPendente === "bloqueado" ? "Bloquear" : "Liberar"} ${selectedIds.length} posição(ões)?`}
          description={[
            statusPendente === "bloqueado"
              ? "As posições deixam de receber endereçamento até serem liberadas."
              : "As posições voltam a receber endereçamento.",
            statusPendente === "livre" && comSaldo > 0
              ? `${comSaldo} das selecionadas ainda têm saldo e serão recusadas: transfira o estoque antes de liberar.`
              : null,
          ]
            .filter(Boolean)
            .join(" ")}
        />

        <PosicaoDetalhesDialog
          position={selectedPosicao}
          onClose={() => setSelectedPosicao(null)}
        />
      </AppLayout>
    </>
  );
}
