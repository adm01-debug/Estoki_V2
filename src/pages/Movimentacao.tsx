import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { ErrorState } from "@/components/common/AsyncStates";
import { supabase } from "@/integrations/supabase/client";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, ArrowRight, ChevronLeft, ChevronRight, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const TIPO_ICONS: Record<string, string> = {
  recebimento_nf: "📥",
  conferencia: "✅",
  triagem_inicio: "🔍",
  triagem_fim: "✔️",
  armazenamento: "📍",
  transferencia: "🔄",
  reserva: "🔒",
  separacao: "📦",
  conferencia_expedicao: "📋",
  carregamento: "🚚",
  saida_transporte: "📤",
  entrega: "🎯",
  devolucao: "↩️",
  ajuste_estoque: "⚖️",
};

function tipoIcon(tipo: string) {
  return TIPO_ICONS[tipo] || "📦";
}

const PAGE_SIZE = 50;

const PERIODOS: Record<string, number | null> = {
  hoje: 1,
  semana: 7,
  mes: 30,
};

export default function MovimentacaoPage() {
  const { t } = useTranslation();
  const tipoLabel = (tipo: string) =>
    t(`movimentacao.types.${tipo}`, { defaultValue: tipo || "?" });
  const [activeTab, setActiveTab] = useState("historico");
  const [searchTerm, setSearchTerm] = useState("");
  const [periodoFiltro, setPeriodoFiltro] = useState("todos");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, periodoFiltro]);

  const filtrosAtuais = useMemo(
    () => ({ search: searchTerm, periodo: periodoFiltro }),
    [searchTerm, periodoFiltro]
  );

  const aplicarFiltros = useCallback((filtros: Record<string, unknown>) => {
    setSearchTerm(typeof filtros.search === "string" ? filtros.search : "");
    setPeriodoFiltro(typeof filtros.periodo === "string" ? filtros.periodo : "todos");
  }, []);

  useApplyDefaultSavedFilter("movimentacao", aplicarFiltros);

  const desde = useMemo(() => {
    const dias = PERIODOS[periodoFiltro];
    if (!dias) return null;
    const d = new Date();
    d.setDate(d.getDate() - dias);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, [periodoFiltro]);

  const {
    data: resultado,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["rastreamento_historico", { page, searchTerm, desde }],
    queryFn: async () => {
      let query = supabase
        .from("rastreamento_historico")
        .select(
          `*, produtos(nome), lotes(numero_lote), profiles:operador_id(nome), prova:lotes()`,
          {
            count: "exact",
          }
        )
        // E314: anti-join — movimentacao de lote de prova fora da lista e do total.
        .eq("prova.eh_teste", true)
        .is("prova", null);

      if (desde) query = query.gte("created_at", desde);
      if (searchTerm) {
        const term = searchTerm.replace(/[(),]/g, " ").trim();
        if (term) {
          query = query.or(
            `descricao.ilike.%${term}%,localizacao.ilike.%${term}%,documento_referencia.ilike.%${term}%`
          );
        }
      }

      const from = (page - 1) * PAGE_SIZE;
      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, from + PAGE_SIZE - 1);

      if (error) throw error;
      return {
        itens: (data || []).map((m: any) => ({
          id: m.id,
          tipo: m.tipo_evento,
          produto_nome: m.produtos?.nome || m.descricao || "?",
          lote_numero: m.lotes?.numero_lote,
          quantidade: m.quantidade || 0,
          localizacao: m.localizacao,
          descricao: m.descricao || "",
          operador_nome: m.profiles?.nome,
          created_at: m.created_at,
        })),
        total: count || 0,
      };
    },
  });

  const movimentacoes = useMemo(() => resultado?.itens ?? [], [resultado]);
  const total = resultado?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Stats da pagina atual
  const stats = useMemo(() => {
    const entradas = movimentacoes.filter((m) =>
      ["recebimento_nf", "entrada_devolucao"].includes(m.tipo as string)
    ).length;
    const saidas = movimentacoes.filter((m) =>
      ["saida_transporte", "separacao"].includes(m.tipo as string)
    ).length;
    const remanejamentos = movimentacoes.filter((m) =>
      ["armazenamento", "transferencia"].includes(m.tipo as string)
    ).length;
    return { entradas, saidas, remanejamentos };
  }, [movimentacoes]);

  return (
    <AppLayout title={t("movimentacao.title")} showBack>
      <div className="space-y-4 p-4">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border bg-card p-4 text-center">
            <div className="mb-1 text-xs font-medium text-muted-foreground uppercase">
              {t("movimentacao.inbound")}
            </div>
            <div className="text-2xl font-bold text-green-600">{stats.entradas}</div>
          </div>
          <div className="rounded-xl border bg-card p-4 text-center">
            <div className="mb-1 text-xs font-medium text-muted-foreground uppercase">
              {t("movimentacao.outbound")}
            </div>
            <div className="text-2xl font-bold text-red-600">{stats.saidas}</div>
          </div>
          <div className="rounded-xl border bg-card p-4 text-center">
            <div className="mb-1 text-xs font-medium text-muted-foreground uppercase">
              {t("movimentacao.transfers")}
            </div>
            <div className="text-2xl font-bold text-blue-600">{stats.remanejamentos}</div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="historico" className="gap-2">
              <Clock className="h-4 w-4" />
              {t("movimentacao.history")}
              {total > 0 && (
                <span className="ml-1 rounded-full bg-primary/20 px-1.5 text-xs">{total}</span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="historico" className="space-y-4 pt-4">
            {/* Filters */}
            <div className="flex gap-2">
              <Input
                aria-label={t("movimentacao.searchLabel")}
                placeholder={t("movimentacao.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
              <select
                value={periodoFiltro}
                onChange={(e) => setPeriodoFiltro(e.target.value)}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="todos">{t("movimentacao.periodAll")}</option>
                <option value="hoje">{t("movimentacao.periodToday")}</option>
                <option value="semana">{t("movimentacao.periodWeek")}</option>
                <option value="mes">{t("movimentacao.periodMonth")}</option>
              </select>
              <SavedFiltersDropdown
                entityType="movimentacao"
                currentFilters={filtrosAtuais}
                onApplyFilter={aplicarFiltros}
              />
            </div>

            {/* List */}
            {isError ? (
              <ErrorState message={t("movimentacao.loadError")} onRetry={() => refetch()} />
            ) : isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="animate-pulse rounded-xl border bg-card p-4">
                    <div className="mb-2 h-3 w-24 rounded bg-muted" />
                    <div className="mb-1 h-4 w-32 rounded bg-muted" />
                    <div className="h-3 w-48 rounded bg-muted" />
                  </div>
                ))}
              </div>
            ) : movimentacoes.length === 0 ? (
              <div className="rounded-xl bg-muted/50 p-8 text-center">
                <Package className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {searchTerm || periodoFiltro !== "todos"
                    ? "Nenhuma movimentação encontrada nesse filtro"
                    : "Nenhuma movimentação registrada"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {movimentacoes.map((mov) => (
                  <div
                    key={mov.id}
                    className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/30"
                  >
                    <div className="mb-1 text-xs text-muted-foreground">
                      {format(new Date(mov.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-xl">{tipoIcon(mov.tipo as string)}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold">{tipoLabel(mov.tipo as string)}</div>
                        <div className="truncate text-sm text-muted-foreground">
                          {mov.produto_nome}
                          {mov.quantidade > 0 && ` · ${mov.quantidade} un`}
                        </div>
                        {mov.localizacao && (
                          <div className="text-xs text-muted-foreground">📍 {mov.localizacao}</div>
                        )}
                        {mov.operador_nome && (
                          <div className="text-xs text-muted-foreground">
                            Por: {mov.operador_nome}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Anterior
                </Button>
                <span className="text-xs text-muted-foreground">
                  Página {page} de {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || isFetching}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Próxima
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
