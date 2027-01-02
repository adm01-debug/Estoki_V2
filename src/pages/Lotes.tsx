import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { LotesCharts } from "@/components/charts/WMSModuleCharts";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { loteDeProva } from "@/lib/contagemDoLote";
import { canTransition, type StatusOf } from "@/lib/state-machines";
import { ErrorState } from "@/components/common/AsyncStates";
import { SEO } from "@/components/common/SEO";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { SkeletonCard } from "@/components/ui/skeleton-card";
import { toast } from "sonner";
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
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  Search,
  Filter,
  Package,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  Eye,
  Copy,
  MoreHorizontal,
  ShieldAlert,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { ExpirationWarning } from "@/components/wms/ExpirationWarning";
import { CopyButton } from "@/components/ui/copy-button";
import { NovoLoteDialog } from "@/features/inventory/components/NovoLoteDialog";
import { TrilhaLoteDialog } from "@/features/inventory/components/TrilhaLoteDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { format, differenceInDays } from "date-fns";
import { useTranslation } from "react-i18next";
import { ptBR } from "date-fns/locale";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  aguardando: { label: "Aguardando", variant: "outline" },
  em_transito: { label: "Em Trânsito", variant: "secondary" },
  recebido: { label: "Recebido", variant: "secondary" },
  em_conferencia: { label: "Em Conferência", variant: "default" },
  conferido: { label: "Conferido", variant: "default" },
  divergencia: { label: "Divergência", variant: "destructive" },
  quarentena: { label: "lotes.quarentena", variant: "destructive" },
  cancelado: { label: "Cancelado", variant: "destructive" },
};

async function fetchLotes() {
  // .limit(500) sumia com o excedente: lote que nao aparece na lista nao e expedido.
  const { linhas } = await buscarPaginado((de, ate) =>
    supabase
      .from("lotes")
      .select("*, produtos(nome, sku)")
      .order("created_at", { ascending: false })
      .order("id")
      .range(de, ate)
  );
  return linhas;
}

export default function LotesPage() {
  const { t } = useTranslation();
  // O scanner le um lote e chega em /lotes?lote=<id>; sem ler o parametro a busca vinha vazia.
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("lote") ?? "");
  const [statusFilter, setStatusFilter] = useState("todos");

  const filtrosAtuais = useMemo(() => ({ search, status: statusFilter }), [search, statusFilter]);

  const aplicarFiltros = useCallback((filtros: Record<string, unknown>) => {
    setSearch(typeof filtros.search === "string" ? filtros.search : "");
    setStatusFilter(typeof filtros.status === "string" ? filtros.status : "todos");
  }, []);

  useApplyDefaultSavedFilter("lotes", aplicarFiltros);
  const [sortBy, setSortBy] = useState<"recent" | "expiry" | "qty">("recent");

  const {
    data: lotes = [],
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["lotes-list"],
    queryFn: fetchLotes,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  if (error) toast.error("Erro ao carregar lotes");

  const queryClient = useQueryClient();
  const { role } = useAuth();
  const podeAlterar = role === "admin" || role === "supervisor";
  const [confirmando, setConfirmando] = useState<{
    lote: string;
    status: "quarentena" | "conferido";
    statusAtual: StatusOf<"lote">;
  } | null>(null);
  const [verTrilha, setVerTrilha] = useState<{ id: string; numero_lote: string } | null>(null);
  // A busca global manda ?verLote=<id>; abre a trilha do lote encontrado.
  const verLoteParam = searchParams.get("verLote");
  useEffect(() => {
    if (!verLoteParam) return;
    const alvo = lotes.find((l) => l.id === verLoteParam);
    if (alvo) setVerTrilha({ id: alvo.id, numero_lote: alvo.numero_lote });
  }, [verLoteParam, lotes]);

  // V056: a tela era somente leitura. Bloquear e quarentenar usam o enum
  // status_recebimento (que ja tem 'quarentena'); a RLS de lotes decide quem pode.
  const alterarStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      statusAtual,
    }: {
      id: string;
      status: "quarentena" | "conferido";
      statusAtual: StatusOf<"lote">;
    }) => {
      // F221: a tela era o unico caminho que mexia em lotes.status sem passar pela maquina de estados.
      if (!canTransition("lote", statusAtual, status)) {
        throw new Error(
          `Transição inválida: lote em "${statusAtual}" não pode ir para "${status}".`
        );
      }
      const resultado = await supabase.from("lotes").update({ status }).eq("id", id).select("id");
      exigirLinhaAfetada(resultado, "alterar o status do lote");
    },
    onSuccess: (_d, v) => {
      toast.success(
        v.status === "quarentena" ? "Lote enviado para quarentena" : "Lote liberado da quarentena"
      );
      queryClient.invalidateQueries({ queryKey: ["lotes-list"] });
      setConfirmando(null);
    },
    onError: (e: Error) => toast.error(`Não foi possível alterar o lote: ${e.message}`),
  });

  const filtered = useMemo(() => {
    const result = lotes.filter((l) => {
      const matchSearch =
        !search ||
        l.id === search ||
        l.numero_lote.toLowerCase().includes(search.toLowerCase()) ||
        l.produtos?.nome?.toLowerCase().includes(search.toLowerCase()) ||
        l.fornecedor?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "todos" || l.status === statusFilter;
      return matchSearch && matchStatus;
    });

    return result.sort((a, b) => {
      if (sortBy === "expiry") {
        if (!a.data_validade) return 1;
        if (!b.data_validade) return -1;
        return new Date(a.data_validade).getTime() - new Date(b.data_validade).getTime();
      }
      if (sortBy === "qty") {
        return b.quantidade_atual - a.quantidade_atual;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [lotes, search, statusFilter, sortBy]);

  const stats = useMemo(() => {
    // E314: lote de prova segue na lista, mas nao conta nos totais.
    const reais = lotes.filter((l) => !loteDeProva(l));
    const total = reais.length;
    const conferidos = reais.filter((l) => l.status === "conferido").length;
    const pendentes = reais.filter((l) =>
      ["aguardando", "em_transito", "recebido"].includes(l.status)
    ).length;
    const comDivergencia = reais.filter((l) => l.status === "divergencia").length;
    const vencendo = reais.filter((l) => {
      if (!l.data_validade) return false;
      return differenceInDays(new Date(l.data_validade), new Date()) <= 30;
    }).length;
    return { total, conferidos, pendentes, comDivergencia, vencendo };
  }, [lotes]);

  if (error) {
    return (
      <AppLayout title="Lotes" showBack>
        <PageTransition>
          <ErrorState message="Não foi possível carregar os lotes." onRetry={() => refetch()} />
        </PageTransition>
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout title="Lotes" showBack>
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
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} lines={2} />
            ))}
          </div>
        </PageTransition>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Lotes" showBack>
      <SEO
        title="Lotes"
        path="/lotes"
        description="Gestão e rastreabilidade de lotes de estoque no ESTOKI WMS."
      />
      <PageTransition>
        <div className="space-y-4 p-4">
          {/* Stats */}
          <motion.div
            className="grid grid-cols-2 gap-3 md:grid-cols-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Layers className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total de Lotes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-success/10 p-2">
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-success">{stats.conferidos}</p>
                    <p className="text-xs text-muted-foreground">Conferidos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-warning/10 p-2">
                    <Clock className="h-5 w-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-warning">{stats.pendentes}</p>
                    <p className="text-xs text-muted-foreground">Pendentes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-destructive/10 p-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-destructive">{stats.comDivergencia}</p>
                    <p className="text-xs text-muted-foreground">Divergências</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Charts */}
          {/* E314: lote de prova nao entra nos graficos de estoque */}
          {lotes.length > 0 && <LotesCharts lotes={lotes.filter((l) => !loteDeProva(l))} />}

          {/* Search & Filter */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Buscar lote, produto, fornecedor"
                placeholder="Buscar lote, produto, fornecedor..."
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
            <Select value={sortBy} onValueChange={(v: "recent" | "expiry" | "qty") => setSortBy(v)}>
              <SelectTrigger aria-label="Ordenar por" className="w-[140px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recentes</SelectItem>
                <SelectItem value="expiry">Validade (FEFO)</SelectItem>
                <SelectItem value="qty">Quantidade</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger aria-label="Filtrar por status" className="w-[150px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {Object.entries(statusConfig).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>
                    {cfg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <SavedFiltersDropdown
              entityType="lotes"
              currentFilters={filtrosAtuais}
              onApplyFilter={aplicarFiltros}
            />
            {podeAlterar && <NovoLoteDialog onSuccess={() => refetch()} />}
          </div>

          {/* Lotes List */}
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Layers className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground">Nenhum lote encontrado</p>
                </CardContent>
              </Card>
            ) : (
              <AnimatePresence>
                {filtered.map((lote, index) => {
                  const cfg = statusConfig[lote.status] || {
                    label: lote.status,
                    variant: "outline" as const,
                  };
                  const cfgLabel = lote.status === "quarentena" ? t("lotes.quarentena") : cfg.label;
                  const diasValidade = lote.data_validade
                    ? differenceInDays(new Date(lote.data_validade), new Date())
                    : null;
                  return (
                    <motion.div
                      key={lote.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <Card className="transition-colors hover:border-primary/50">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex flex-wrap items-center gap-2">
                                <div className="flex items-center gap-1">
                                  <p className="font-semibold">{lote.numero_lote}</p>
                                  <CopyButton text={lote.numero_lote} className="h-6 w-6" />
                                </div>
                                <Badge variant={cfg.variant}>{cfgLabel}</Badge>
                                {/* F-ORFAO: o badge so aparecia com diasValidade >= 0, entao lote
                                    JA vencido ficava sem marca nenhuma na lista — mesmo sendo
                                    contado no card "vencendo" (`:181-183`, que usa <= 30). */}
                                {diasValidade !== null && diasValidade <= 30 && (
                                  <ExpirationWarning
                                    expirationDate={new Date(lote.data_validade as string)}
                                    className="text-xs"
                                  />
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <span className="truncate">
                                  {lote.produtos?.nome || "Produto removido"}
                                </span>
                                {lote.produtos?.sku && (
                                  <>
                                    <span className="mx-1">•</span>
                                    <span className="flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                                      {lote.produtos.sku}
                                      <CopyButton text={lote.produtos.sku} className="h-4 w-4" />
                                    </span>
                                  </>
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Package className="h-3 w-3" /> Qtd: {lote.quantidade_atual}/
                                  {lote.quantidade_inicial}
                                </span>
                                {lote.fornecedor && <span>Fornecedor: {lote.fornecedor}</span>}
                                <span className="flex items-center gap-1">
                                  <CalendarDays className="h-3 w-3" />
                                  {format(new Date(lote.data_recebimento), "dd/MM/yyyy", {
                                    locale: ptBR,
                                  })}
                                </span>
                              </div>
                            </div>
                            {podeAlterar && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Ações do lote ${lote.numero_lote}`}
                                    className="h-8 w-8 shrink-0"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>{t("lotes.acoesLote")}</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setVerTrilha({ id: lote.id, numero_lote: lote.numero_lote })
                                    }
                                  >
                                    <Eye className="mr-2 h-4 w-4" />
                                    {t("lotes.trilha.acao")}
                                  </DropdownMenuItem>
                                  {lote.status === "quarentena" ? (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        alterarStatus.mutate({
                                          id: lote.id,
                                          status: "conferido",
                                          statusAtual: lote.status,
                                        })
                                      }
                                      disabled={alterarStatus.isPending}
                                    >
                                      <ShieldCheck className="mr-2 h-4 w-4" />
                                      {t("lotes.liberarQuarentena")}
                                    </DropdownMenuItem>
                                  ) : canTransition("lote", lote.status, "quarentena") ? (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        setConfirmando({
                                          lote: lote.id,
                                          status: "quarentena",
                                          statusAtual: lote.status,
                                        })
                                      }
                                      disabled={alterarStatus.isPending}
                                    >
                                      <Lock className="mr-2 h-4 w-4" />
                                      {t("lotes.bloquearQuarentena")}
                                    </DropdownMenuItem>
                                  ) : null}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>

        <TrilhaLoteDialog lote={verTrilha} onOpenChange={(v) => !v && setVerTrilha(null)} />

        <AlertDialog open={!!confirmando} onOpenChange={(v) => !v && setConfirmando(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("lotes.confirmarQuarentenaTitulo")}</AlertDialogTitle>
              <AlertDialogDescription>{t("lotes.confirmarQuarentenaTexto")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("lotes.cancelar")}</AlertDialogCancel>
              <AlertDialogAction
                onClick={() =>
                  confirmando &&
                  alterarStatus.mutate({
                    id: confirmando.lote,
                    status: confirmando.status,
                    statusAtual: confirmando.statusAtual,
                  })
                }
              >
                <ShieldAlert className="mr-2 h-4 w-4" />
                {t("lotes.enviarQuarentena")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PageTransition>
    </AppLayout>
  );
}
