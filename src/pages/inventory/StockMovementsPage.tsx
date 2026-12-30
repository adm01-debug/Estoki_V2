import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMovimentacoes } from "@/hooks/useMovimentacoes";
import {
  History,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Search,
  Calendar,
  User,
  Filter,
  Download,
  LayoutGrid,
  List,
  ArrowRight,
  Clock,
  CalendarDays,
  Plus,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Input } from "@/components/ui/input";
import { useCallback, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { exportRowsToCSV } from "@/lib/export";
import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { NovaMovimentacaoDialog } from "@/components/movimentacao/NovaMovimentacaoDialog";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const PERIODOS: Record<string, number | null> = {
  hoje: 1,
  semana: 7,
  mes: 30,
};

export default function StockMovementsPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  // F231: filtro, exportacao, alternancia de visao e "ver detalhes" eram botoes sem handler.
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [visao, setVisao] = useState<"lista" | "grade">("lista");
  const [detalhe, setDetalhe] = useState<(typeof movimentacoes)[number] | null>(null);
  // F377: /movimentacao virou redirect para ca (F376) e levou junto o filtro por
  // periodo e os filtros salvos, que so existiam la. Trouxeram-se para a tela oficial.
  const [periodoFiltro, setPeriodoFiltro] = useState("todos");
  // F378: a tela so lia o historico. O registro manual existia em
  // src/components/movimentacao/ (tipo + detalhes) e nunca foi ligado a nenhuma tela.
  const [novaAberta, setNovaAberta] = useState(false);

  const dataInicio = useMemo(() => {
    const dias = PERIODOS[periodoFiltro];
    if (!dias) return undefined;
    const d = new Date();
    d.setDate(d.getDate() - dias);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [periodoFiltro]);

  // F372: o hook ja expunha `error`, mas a tela o descartava — com a API fora do ar ela
  // mostrava "Nenhum registro encontrado", que o operador lia como historico vazio.
  const {
    movimentacoes,
    loading,
    error,
    registrarMovimentacao,
    refetch,
    carregarMais,
    carregandoMais,
    temMais,
  } = useMovimentacoes({
    dataInicio,
    enableRealtime: true,
  });

  const filtrosAtuais = useMemo(
    () => ({ search: searchTerm, tipo: filtroTipo, periodo: periodoFiltro }),
    [searchTerm, filtroTipo, periodoFiltro]
  );

  const aplicarFiltros = useCallback((filtros: Record<string, unknown>) => {
    setSearchTerm(typeof filtros.search === "string" ? filtros.search : "");
    setFiltroTipo(typeof filtros.tipo === "string" ? filtros.tipo : "todos");
    setPeriodoFiltro(typeof filtros.periodo === "string" ? filtros.periodo : "todos");
  }, []);

  useApplyDefaultSavedFilter("movimentacao", aplicarFiltros);

  const tiposDisponiveis = Array.from(new Set(movimentacoes.map((m) => m.tipo))).sort();

  const filteredMovements = movimentacoes.filter(
    (mov) =>
      (filtroTipo === "todos" || mov.tipo === filtroTipo) &&
      (mov.produto_nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mov.lote_numero?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mov.descricao?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleExport = () => {
    if (filteredMovements.length === 0) {
      toast.error("Nada para exportar com os filtros atuais");
      return;
    }
    exportRowsToCSV(
      ["Data", "Tipo", "Produto", "Lote", "Posicao", "Quantidade", "Operador", "Descricao"],
      filteredMovements.map((m) => [
        format(new Date(m.created_at), "dd/MM/yyyy HH:mm"),
        m.tipo.replace(/_/g, " "),
        m.produto_nome || "",
        m.lote_numero || "",
        m.localizacao || "",
        String(m.quantidade),
        m.operador_nome || "Sistema",
        m.descricao || "",
      ]),
      `movimentacoes_estoki_${new Date().toISOString().split("T")[0]}`
    );
  };

  const getMovementIcon = (tipo: string) => {
    if (tipo.includes("entrada") || tipo.includes("recebimento"))
      return <ArrowDownLeft className="h-4 w-4 text-success" />;
    if (tipo.includes("saida") || tipo.includes("separacao"))
      return <ArrowUpRight className="h-4 w-4 text-destructive" />;
    return <RefreshCw className="h-4 w-4 text-primary" />;
  };

  return (
    <AppLayout title="Histórico Operacional" showBack>
      <PageTransition>
        <div className="mx-auto max-w-[1600px] space-y-8 p-4 md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-1">
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                Fluxo de Movimentações
              </h1>
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                <Clock className="h-3.5 w-3.5" />
                Log de auditoria completo e imutável
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full md:w-80">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="SKU, Lote ou Descrição"
                  placeholder="SKU, Lote ou Descrição..."
                  className="h-10 rounded-xl bg-muted/30 pl-10 transition-all focus:bg-background"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={filtroTipo} onValueChange={setFiltroTipo}>
                <SelectTrigger
                  aria-label={t("movimentacoes.filtrarPorTipo")}
                  className="h-10 w-44 rounded-xl"
                >
                  <Filter className="mr-2 h-4 w-4 shrink-0" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">{t("movimentacoes.todosTipos")}</SelectItem>
                  {tiposDisponiveis.map((tipo) => (
                    <SelectItem key={tipo} value={tipo}>
                      {tipo.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={periodoFiltro} onValueChange={setPeriodoFiltro}>
                <SelectTrigger
                  aria-label={t("movimentacoes.filtrarPorPeriodo", { defaultValue: "Período" })}
                  className="h-10 w-36 rounded-xl"
                >
                  <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">
                    {t("movimentacoes.periodoTodos", { defaultValue: "Todo período" })}
                  </SelectItem>
                  <SelectItem value="hoje">
                    {t("movimentacoes.periodoHoje", { defaultValue: "Hoje" })}
                  </SelectItem>
                  <SelectItem value="semana">
                    {t("movimentacoes.periodoSemana", { defaultValue: "Últimos 7 dias" })}
                  </SelectItem>
                  <SelectItem value="mes">
                    {t("movimentacoes.periodoMes", { defaultValue: "Últimos 30 dias" })}
                  </SelectItem>
                </SelectContent>
              </Select>
              <SavedFiltersDropdown
                entityType="movimentacao"
                currentFilters={filtrosAtuais}
                onApplyFilter={aplicarFiltros}
              />
              <Button
                aria-label="Exportar"
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-xl border-border/40"
                onClick={handleExport}
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                className="h-10 rounded-xl"
                onClick={() => setNovaAberta(true)}
                aria-label={t("movimentacoes.nova.abrir")}
              >
                <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                {t("movimentacoes.nova.abrir")}
              </Button>
            </div>
          </div>

          <Card className="glass-card overflow-hidden border-border/30">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/20 bg-muted/20 px-8 py-6">
              <div className="space-y-1">
                <CardTitle className="font-black tracking-tight">Linha do Tempo</CardTitle>
                <CardDescription className="text-xs font-medium">
                  Fluxo cronológico de entradas, saídas e transferências
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-border/40 bg-muted/50 p-1">
                  <Button
                    aria-label="Ver em lista"
                    variant="ghost"
                    size="icon"
                    onClick={() => setVisao("lista")}
                    className={cn(
                      "h-7 w-7 rounded-md",
                      visao === "lista"
                        ? "bg-background text-primary shadow-xs"
                        : "text-muted-foreground"
                    )}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    aria-label="Ver em grade"
                    variant="ghost"
                    size="icon"
                    onClick={() => setVisao("grade")}
                    className={cn(
                      "h-7 w-7 rounded-md",
                      visao === "grade"
                        ? "bg-background text-primary shadow-xs"
                        : "text-muted-foreground"
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                </div>
                <Badge
                  variant="outline"
                  className="rounded-full border-primary/20 bg-primary/5 px-3 text-[10px] font-black tracking-widest text-primary uppercase"
                >
                  {filteredMovements.length} Registros
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-2xl" />
                  ))}
                </div>
              ) : error ? (
                <div role="alert" className="py-20 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10">
                    <History className="h-8 w-8 text-destructive" />
                  </div>
                  <p className="text-sm font-bold text-destructive">
                    Nao foi possivel carregar as movimentacoes
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{error}</p>
                  <Button variant="outline" size="sm" className="mt-4" onClick={() => refetch()}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Tentar novamente
                  </Button>
                </div>
              ) : filteredMovements.length === 0 ? (
                <div className="py-20 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50">
                    <History className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-bold text-muted-foreground">
                    Nenhum registro encontrado
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Tente ajustar seus filtros ou termos de busca.
                  </p>
                </div>
              ) : (
                <div
                  className={cn(
                    "relative before:absolute before:inset-0 before:ml-5.5 before:h-full before:w-0.5 before:-translate-x-px before:bg-linear-to-b before:from-border/10 before:via-border/60 before:to-border/10",
                    visao === "grade" ? "grid gap-4 md:grid-cols-2 xl:grid-cols-3" : "space-y-4"
                  )}
                >
                  <AnimatePresence mode="popLayout">
                    {filteredMovements.map((mov, idx) => (
                      <motion.div
                        key={mov.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, delay: idx * 0.03 }}
                        className="group/item relative flex items-center justify-between gap-6 rounded-2xl border border-border/30 bg-card/50 p-5 pl-14 transition-all duration-300 hover:bg-muted/20 hover:shadow-lg"
                      >
                        <div
                          className={cn(
                            "absolute left-0 ml-0 flex h-11 w-11 items-center justify-center rounded-2xl border shadow-xs transition-transform group-hover/item:scale-110 group-hover/item:rotate-6",
                            mov.tipo.includes("entrada")
                              ? "border-success/20 bg-success/5"
                              : mov.tipo.includes("saida")
                                ? "border-destructive/20 bg-destructive/5"
                                : "border-primary/20 bg-primary/5"
                          )}
                        >
                          {getMovementIcon(mov.tipo)}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center gap-3">
                            <span className="truncate text-sm font-black tracking-tight text-foreground">
                              {mov.descricao}
                            </span>
                            <Badge
                              variant="outline"
                              className={cn(
                                "rounded-full px-2 py-0 text-[9px] font-black tracking-widest uppercase",
                                mov.tipo.includes("entrada")
                                  ? "border-success/30 bg-success/5 text-success"
                                  : mov.tipo.includes("saida")
                                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                                    : "border-primary/30 bg-primary/5 text-primary"
                              )}
                            >
                              {mov.tipo.replace(/_/g, " ")}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground">
                            <span className="truncate">
                              {mov.produto_nome || "Produto desconhecido"}
                            </span>
                            {mov.lote_numero && (
                              <>
                                <div className="h-1 w-1 rounded-full bg-border" />
                                <span>
                                  Lote:{" "}
                                  <span className="font-bold text-foreground">
                                    {mov.lote_numero}
                                  </span>
                                </span>
                              </>
                            )}
                            {mov.localizacao && (
                              <>
                                <div className="h-1 w-1 rounded-full bg-border" />
                                <span>
                                  Posição:{" "}
                                  <span className="font-bold text-foreground">
                                    {mov.localizacao}
                                  </span>
                                </span>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-4 pt-1">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(mov.created_at), "dd MMM yyyy • HH:mm", {
                                locale: ptBR,
                              })}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                              <User className="h-3 w-3" />
                              {mov.operador_nome || "Sistema Automatizado"}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p
                            className={cn(
                              "text-2xl leading-none font-black tracking-tighter",
                              mov.tipo.includes("entrada")
                                ? "text-success"
                                : mov.tipo.includes("saida")
                                  ? "text-destructive"
                                  : "text-primary"
                            )}
                          >
                            {mov.tipo.includes("saida") ? "-" : "+"}
                            {mov.quantidade}
                          </p>
                          <p className="mt-1 text-[9px] font-bold tracking-widest text-muted-foreground uppercase">
                            unidades
                          </p>
                        </div>

                        <div className="shrink-0 border-l border-border/20 pl-4">
                          <Button
                            aria-label="Ver detalhes"
                            variant="ghost"
                            size="icon"
                            onClick={() => setDetalhe(mov)}
                            className="h-8 w-8 rounded-full opacity-0 transition-opacity group-hover/item:opacity-100"
                          >
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
              {/* F379: antes a tela parava na 50a movimentacao sem avisar. */}
              {!loading && !error && temMais && (
                <div className="mt-6 flex justify-center">
                  <Button
                    variant="outline"
                    onClick={() => carregarMais()}
                    disabled={carregandoMais}
                  >
                    {carregandoMais ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Carregando...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Carregar mais registros
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>

      <NovaMovimentacaoDialog
        open={novaAberta}
        onOpenChange={setNovaAberta}
        onRegistrar={registrarMovimentacao}
        onRegistrada={() => refetch()}
      />

      <Sheet open={Boolean(detalhe)} onOpenChange={(v) => !v && setDetalhe(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{detalhe?.produto_nome || "Movimentação"}</SheetTitle>
            <SheetDescription>
              {detalhe ? format(new Date(detalhe.created_at), "dd/MM/yyyy 'às' HH:mm") : ""}
            </SheetDescription>
          </SheetHeader>
          {detalhe && (
            <dl className="space-y-4 px-4 pb-6 text-sm">
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("movimentacoes.tipo")}
                </dt>
                <dd className="capitalize">{detalhe.tipo.replace(/_/g, " ")}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("movimentacoes.quantidade")}
                </dt>
                <dd>{detalhe.quantidade} unidades</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("movimentacoes.lote")}
                </dt>
                <dd>{detalhe.lote_numero || "Sem lote"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("movimentacoes.posicao")}
                </dt>
                <dd>{detalhe.localizacao || "Sem posição"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("movimentacoes.operador")}
                </dt>
                <dd>{detalhe.operador_nome || "Sistema Automatizado"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("movimentacoes.descricao")}
                </dt>
                <dd className="whitespace-pre-wrap">{detalhe.descricao || "Sem descrição"}</dd>
              </div>
            </dl>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
}
