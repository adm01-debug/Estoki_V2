import { motion } from "framer-motion";
import { loteDeProva } from "@/lib/contagemDoLote";
import { cn } from "@/lib/utils";
import { RecebimentoCharts } from "@/components/charts/WMSModuleCharts";
import { SEO } from "@/components/common/SEO";
import { PageLoader, ErrorState } from "@/components/common/AsyncStates";
import { EmptyState } from "@/components/common/EmptyState";
import { useState, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Plus,
  Search,
  Package,
  ChevronRight,
  Loader2,
  Truck,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ArrowRightCircle,
  ShieldCheck,
  ShieldAlert,
  History,
} from "lucide-react";
import { FiltroRolavel } from "@/components/common/FiltroRolavel";
import { lerRascunho } from "@/hooks/useDraft";
import { haptics } from "@/utils/haptics";
import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import { BasePageTemplate } from "@/components/templates/BasePageTemplate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useRecebimentos } from "../hooks/useRecebimentos";
import { NovoRecebimentoDialog } from "../components/NovoRecebimentoDialog";
import { ImportarNFDialog } from "../components/ImportarNFDialog";
import { AcoesDaChegada } from "../components/AcoesDaChegada";
import { OQueVaiChegar } from "../components/OQueVaiChegar";
import { chegadasPrevistas } from "../utils/chegadasPrevistas";
import { contagemDoLote } from "@/lib/contagemDoLote";
import { Progress } from "@/components/ui/progress";

type StatusRecebimento =
  | "aguardando"
  | "em_transito"
  | "recebido"
  | "em_conferencia"
  | "conferido"
  | "divergencia"
  | "cancelado"
  | "quarentena";

const statusConfig: Record<
  StatusRecebimento,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    icon: React.ReactNode;
  }
> = {
  aguardando: { label: "Aguardando", variant: "outline", icon: <Clock className="h-3 w-3" /> },
  em_transito: { label: "Em Trânsito", variant: "secondary", icon: <Truck className="h-3 w-3" /> },
  recebido: { label: "Recebido", variant: "default", icon: <Package className="h-3 w-3" /> },
  em_conferencia: {
    label: "Em Conferência",
    variant: "secondary",
    icon: <Clock className="h-3 w-3" />,
  },
  conferido: { label: "Conferido", variant: "default", icon: <CheckCircle className="h-3 w-3" /> },
  divergencia: {
    label: "Divergência",
    variant: "destructive",
    icon: <AlertTriangle className="h-3 w-3" />,
  },
  cancelado: { label: "Cancelado", variant: "destructive", icon: <XCircle className="h-3 w-3" /> },
  // F131: o enum do banco (20261214044000_ENUM_status_recebimento_alinhado.sql) tem
  // `quarentena`; sem entrada aqui o lote caia no fallback `statusConfig.aguardando` e
  // aparecia como "Aguardando", escondendo a quarentena do operador.
  quarentena: {
    label: "Quarentena",
    variant: "outline",
    icon: <ShieldAlert className="h-3 w-3" />,
  },
};

/** Não é status: reúne o que ainda não chegou, por prazo. */
const VAI_CHEGAR = "vai_chegar";

/** Linha de onde o operador saiu, para o retorno realçar a mesma posição da lista (U-032). */
const CHAVE_ULTIMO_ABERTO = "estoki:recebimento:ultimoAberto";

// Filtro de status é segmented control: `role="group"` + `aria-pressed` por
// botão. As classes replicam o `TabsTrigger` que existia aqui (mesmo visual),
// mas sem o `aria-controls` órfão que o Radix Tabs gerava sem `TabsContent`.
const FILTRO_ITEM_CLASS =
  "inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground ring-offset-background transition-all hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const FILTRO_ITEM_ATIVO_CLASS = "bg-background text-foreground shadow-xs";

export default function RecebimentoPage() {
  const navigate = useNavigate();
  // INSERT e UPDATE em lotes sao de admin/supervisor pela RLS
  // (supabase/migrations/20260516140930_06010ed1-5d32-4d8d-9c17-6c2c9a3a68b6.sql:38-46) — e
  // o INSERT em nfe_documents/nfe_items, que o ImportarNFDialog grava (ImportarNFDialog.tsx:82
  // e :109), e admin/supervisor por outra policy
  // (supabase/migrations/20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql:61-63).
  // A lista e a busca continuam visiveis para todos: o SELECT de lotes nao e restrito. O que
  // some para quem nao pode registrar sao as portas de escrita: os dois dialogos do header e
  // a ida para a tela de conferencia, que faz UPDATE em lotes
  // (ConferenciaRecebimento.tsx:177-178).
  const { role } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const podeRegistrar = role === "admin" || role === "supervisor";
  const [searchParams, setSearchParams] = useSearchParams();
  const { recebimentos, isLoading, error } = useRecebimentos({ enableRealtime: true });

  const items = recebimentos || [];
  // E314: o lote de prova segue na lista, mas nao conta em totais, graficos e previsao.
  const reais = useMemo(() => (recebimentos || []).filter((r) => !loteDeProva(r)), [recebimentos]);

  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get("status") || "todos");

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("q", searchTerm);
    if (statusFilter && statusFilter !== "todos") params.set("status", statusFilter);
    setSearchParams(params, { replace: true });
  }, [searchTerm, statusFilter, setSearchParams]);

  const filteredItems = useMemo(() => {
    const lowerSearch = searchTerm.trim().toLowerCase();
    return (items as any[]).filter((item) => {
      const matchesSearch =
        !lowerSearch ||
        (item.numero_lote && item.numero_lote.toLowerCase().includes(lowerSearch)) ||
        (item.fornecedor && item.fornecedor.toLowerCase().includes(lowerSearch)) ||
        (item.pedido_compra && item.pedido_compra.toLowerCase().includes(lowerSearch)) ||
        (item.produto?.nome && item.produto.nome.toLowerCase().includes(lowerSearch)) ||
        (item.produto?.sku && item.produto.sku.toLowerCase().includes(lowerSearch));

      const matchesStatus =
        statusFilter === "todos" || statusFilter === VAI_CHEGAR || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [items, searchTerm, statusFilter]);

  // U-140: lote com rascunho local de conferencia (U-128) ganha marca de "em andamento" na
  // linha, porque o status `em_conferencia` do banco e global e nao diz que a conferencia
  // parada no meio e deste operador, neste navegador.
  const idsComRascunho = useMemo(() => {
    const comRascunho = new Set<string>();
    for (const item of filteredItems as any[]) {
      if (lerRascunho(`conferencia:${item.id}`)) comRascunho.add(item.id);
    }
    return comRascunho;
  }, [filteredItems]);

  // U-032: ao voltar da ficha/conferencia, rola ate a linha de origem e a realca por 2s, em vez
  // de devolver o operador ao topo de uma lista longa.
  const [idRealcado, setIdRealcado] = useState<string | null>(null);
  const jaRolou = useRef(false);

  useEffect(() => {
    if (jaRolou.current || filteredItems.length === 0) return;
    const doState = (location.state as { fromId?: string } | null)?.fromId;
    const guardado = (() => {
      try {
        return window.sessionStorage.getItem(CHAVE_ULTIMO_ABERTO);
      } catch {
        return null;
      }
    })();
    const alvo = doState ?? guardado;
    if (!alvo) return;
    jaRolou.current = true;
    try {
      window.sessionStorage.removeItem(CHAVE_ULTIMO_ABERTO);
    } catch {
      // sessionStorage bloqueado: o realce simplesmente nao persiste entre telas.
    }
    document.getElementById(`recebimento-${alvo}`)?.scrollIntoView({ block: "center" });
    setIdRealcado(alvo);
    const timer = window.setTimeout(() => setIdRealcado(null), 2000);
    return () => window.clearTimeout(timer);
  }, [filteredItems, location.state]);

  const lembrarOrigem = (itemId: string) => {
    try {
      window.sessionStorage.setItem(CHAVE_ULTIMO_ABERTO, itemId);
    } catch {
      // Sem sessionStorage sobra o `state: { fromId }` da navegacao.
    }
  };

  const contagens = useMemo(() => {
    const counts = {
      todos: reais.length,
      aguardando: 0,
      em_transito: 0,
      recebido: 0,
      em_conferencia: 0,
      conferido: 0,
      divergencia: 0,
      quarentena: 0,
    };

    (reais as any[]).forEach((r) => {
      if (r.status in counts) {
        (counts as any)[r.status]++;
      }
    });

    return counts;
  }, [reais]);

  const totalPrevisto = useMemo(() => chegadasPrevistas(reais).total, [reais]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <AppLayout title="Recebimento" showBack>
        <PageLoader message="Carregando recebimentos..." />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout title="Recebimento" showBack>
        <ErrorState message={error.message} onRetry={() => window.location.reload()} />
      </AppLayout>
    );
  }

  return (
    <AppLayout showBack>
      <SEO
        title="Recebimento"
        description="Gestão de recebimento de mercadorias e conferência de notas fiscais."
        path="/recebimento"
      />

      <BasePageTemplate
        title="Recebimento"
        description="Gestão de entrada de mercadorias, conferência e integração com estoque."
        headerActions={
          podeRegistrar ? (
            <div className="flex gap-2">
              <ImportarNFDialog />
              <NovoRecebimentoDialog />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Registrar recebimento e conferir nota exigem perfil de supervisor.
            </p>
          )
        }
      >
        <div className="space-y-6">
          <motion.div
            className="flex flex-col gap-3 sm:flex-row"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Buscar lote, fornecedor, pedido"
                placeholder="Buscar lote, fornecedor, pedido..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-11 rounded-xl bg-card/50 pl-10 shadow-xs transition-all focus:bg-card focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </motion.div>

          {/* Charts Organism */}
          {items.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <RecebimentoCharts items={reais} />
            </motion.div>
          )}

          {/* U-114: barra rolável com scroll-snap, setas decorativas e foco sempre à vista. */}
          <FiltroRolavel
            role="group"
            aria-label="Filtrar recebimentos por status"
            className="scrollbar-hide flex h-10 w-full flex-nowrap items-center justify-start gap-1 overflow-x-auto rounded-xl bg-muted/30 p-1"
          >
            <button
              type="button"
              aria-pressed={statusFilter === "todos"}
              onClick={() => setStatusFilter("todos")}
              className={cn(FILTRO_ITEM_CLASS, statusFilter === "todos" && FILTRO_ITEM_ATIVO_CLASS)}
            >
              Todos{" "}
              <Badge variant="secondary" className="ml-1 text-[10px]">
                {contagens.todos}
              </Badge>
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === VAI_CHEGAR}
              onClick={() => setStatusFilter(VAI_CHEGAR)}
              className={cn(
                FILTRO_ITEM_CLASS,
                statusFilter === VAI_CHEGAR && FILTRO_ITEM_ATIVO_CLASS
              )}
            >
              <Truck className="mr-1 h-3 w-3" /> {t("vaiChegar.titulo")}{" "}
              <Badge variant="secondary" className="ml-1 text-[10px]">
                {totalPrevisto}
              </Badge>
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "aguardando"}
              onClick={() => setStatusFilter("aguardando")}
              className={cn(
                FILTRO_ITEM_CLASS,
                statusFilter === "aguardando" && FILTRO_ITEM_ATIVO_CLASS
              )}
            >
              <Clock className="mr-1 h-3 w-3" /> Aguardando{" "}
              <Badge variant="secondary" className="ml-1 text-[10px]">
                {contagens.aguardando}
              </Badge>
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "em_transito"}
              onClick={() => setStatusFilter("em_transito")}
              className={cn(
                FILTRO_ITEM_CLASS,
                statusFilter === "em_transito" && FILTRO_ITEM_ATIVO_CLASS
              )}
            >
              <Truck className="mr-1 h-3 w-3" /> Trânsito{" "}
              <Badge variant="secondary" className="ml-1 text-[10px]">
                {contagens.em_transito}
              </Badge>
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "recebido"}
              onClick={() => setStatusFilter("recebido")}
              className={cn(
                FILTRO_ITEM_CLASS,
                statusFilter === "recebido" && FILTRO_ITEM_ATIVO_CLASS
              )}
            >
              <Package className="mr-1 h-3 w-3" /> Recebido{" "}
              <Badge variant="secondary" className="ml-1 text-[10px]">
                {contagens.recebido}
              </Badge>
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "em_conferencia"}
              onClick={() => setStatusFilter("em_conferencia")}
              className={cn(
                FILTRO_ITEM_CLASS,
                statusFilter === "em_conferencia" && FILTRO_ITEM_ATIVO_CLASS
              )}
            >
              <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Em Conferência{" "}
              <Badge variant="secondary" className="ml-1 text-[10px]">
                {contagens.em_conferencia}
              </Badge>
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "divergencia"}
              onClick={() => setStatusFilter("divergencia")}
              className={cn(
                FILTRO_ITEM_CLASS,
                statusFilter === "divergencia" && FILTRO_ITEM_ATIVO_CLASS
              )}
            >
              <AlertTriangle className="mr-1 h-3 w-3" /> Divergência{" "}
              <Badge variant="destructive" className="ml-1 text-[10px]">
                {contagens.divergencia}
              </Badge>
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "quarentena"}
              onClick={() => setStatusFilter("quarentena")}
              className={cn(
                FILTRO_ITEM_CLASS,
                statusFilter === "quarentena" && FILTRO_ITEM_ATIVO_CLASS
              )}
            >
              <ShieldAlert className="mr-1 h-3 w-3" /> Quarentena{" "}
              <Badge variant="secondary" className="ml-1 text-[10px]">
                {contagens.quarentena}
              </Badge>
            </button>
          </FiltroRolavel>

          {statusFilter === VAI_CHEGAR && <OQueVaiChegar lotes={filteredItems} papel={role} />}

          <div className="grid gap-3">
            {statusFilter === VAI_CHEGAR ? null : filteredItems.length === 0 ? (
              <EmptyState
                title="Nenhum recebimento encontrado"
                description={
                  searchTerm
                    ? "Tente ajustar os filtros de busca para encontrar o que procura."
                    : "Ainda não há registros de recebimento. Clique em 'Novo Recebimento' para começar."
                }
                icon={Package}
                variant="compact"
                className="rounded-3xl border border-dashed border-border/50 bg-card/30 py-20"
              />
            ) : (
              filteredItems.map((item: any, index: number) => {
                const status = statusConfig[item.status as StatusRecebimento] ?? {
                  label: item.status ?? "—",
                  variant: "outline" as const,
                  icon: null,
                };
                const qtdPedida = item.quantidade_pedida || item.quantidade_inicial;
                // Contagem, não saldo: o saldo do lote cai com a separação e acusaria falta.
                const contagem = contagemDoLote(item);
                const contado = contagem ?? 0;
                const progresso = qtdPedida > 0 ? Math.min(100, (contado / qtdPedida) * 100) : 0;
                const temDivergencia =
                  item.status === "divergencia" ||
                  (item.status === "conferido" && contado !== qtdPedida);

                return (
                  <motion.div
                    key={item.id}
                    id={`recebimento-${item.id}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + Math.min(index, 10) * 0.05 }}
                    onClick={
                      podeRegistrar
                        ? () => {
                            haptics.light();
                            lembrarOrigem(item.id);
                            navigate(`/recebimento/${item.id}`, { state: { fromId: item.id } });
                          }
                        : undefined
                    }
                    className={cn(
                      "group rounded-2xl border border-border/50 bg-card p-5 shadow-xs transition-all will-change-transform content-visibility-auto hover:border-primary/30 hover:bg-card/80 hover:shadow-md",
                      podeRegistrar && "cursor-pointer active:scale-[0.98]",
                      idRealcado === item.id && "border-primary ring-2 ring-primary/40"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="font-bold tracking-tight text-primary">
                            {item.numero_lote}
                          </span>
                          <Badge
                            variant={status.variant}
                            className={cn(
                              "gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                              item.status === "divergencia" && "animate-pulse"
                            )}
                          >
                            {status.icon}
                            {status.label}
                          </Badge>
                          {item.nf_entrada && (
                            <Badge
                              variant="outline"
                              className="border-primary/30 text-[10px] font-black text-primary"
                            >
                              NF: {item.nf_entrada}
                            </Badge>
                          )}
                          {item.pedido_compra && (
                            <Badge variant="outline" className="text-[10px] font-medium opacity-70">
                              PC: {item.pedido_compra}
                            </Badge>
                          )}
                          {/* U-140: rascunho local desta conferencia, deste navegador. */}
                          {idsComRascunho.has(item.id) && (
                            <Badge
                              variant="outline"
                              className="gap-1 border-primary/40 text-[10px] font-bold text-primary"
                            >
                              <History aria-hidden="true" className="h-3 w-3" />
                              {t("fluxo.lista.rascunhoLocal")}
                            </Badge>
                          )}
                        </div>
                        <h3 className="truncate text-base font-bold transition-colors group-hover:text-primary">
                          {item.produto?.nome || item.produto_id}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-muted-foreground">
                          {item.produto?.sku && (
                            <span className="text-primary">{item.produto.sku}</span>
                          )}
                          {item.produto?.sku && " • "}
                          {item.fornecedor || "Fornecedor não informado"}
                        </p>

                        {item.previsao_chegada && item.status === "aguardando" && (
                          <div className="mt-3 flex w-fit items-center gap-1.5 rounded-md bg-muted/30 px-2 py-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>
                              Previsão:{" "}
                              {/* Data pura: sem a hora, o fuso mostraria o dia anterior. */}
                              {new Date(`${item.previsao_chegada}T00:00`).toLocaleDateString(
                                "pt-BR"
                              )}
                            </span>
                          </div>
                        )}

                        <AcoesDaChegada
                          lote={item}
                          podeReceber={!!role}
                          podeDecidir={podeRegistrar}
                          podeReabrir={role === "admin"}
                        />

                        {(item.status === "em_conferencia" ||
                          item.status === "recebido" ||
                          item.status === "divergencia") && (
                          <div className="mt-4 flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                              <div className="flex-1 space-y-1.5">
                                <div className="flex justify-between text-[8px] font-black tracking-wider text-muted-foreground uppercase">
                                  <span>Progresso da Conferência</span>
                                  <span>{Math.round(progresso)}%</span>
                                </div>
                                <Progress
                                  value={progresso}
                                  className={cn(
                                    "h-1.5",
                                    item.status === "divergencia" ? "bg-destructive/20" : ""
                                  )}
                                />
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex gap-1.5">
                                <div
                                  title="Volumes Conferidos"
                                  className={cn(
                                    "flex h-6 w-6 items-center justify-center rounded-lg border transition-all",
                                    contado > 0
                                      ? "border-success/30 bg-success/10 text-success"
                                      : "border-border/20 bg-muted text-muted-foreground"
                                  )}
                                >
                                  <CheckCircle className="h-3.5 w-3.5" />
                                </div>
                                <div
                                  title="Integridade Validada"
                                  className={cn(
                                    "flex h-6 w-6 items-center justify-center rounded-lg border transition-all",
                                    item.status === "conferido" || item.status === "divergencia"
                                      ? "border-primary/30 bg-primary/10 text-primary"
                                      : "border-border/20 bg-muted text-muted-foreground"
                                  )}
                                >
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                </div>
                                <div
                                  title="Handoff para Triagem"
                                  className="flex h-6 w-6 items-center justify-center rounded-lg border border-border/20 bg-muted text-muted-foreground"
                                >
                                  <ArrowRightCircle className="h-3.5 w-3.5" />
                                </div>
                              </div>
                              {podeRegistrar && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 p-1 px-2 text-[9px] font-black uppercase transition-all hover:bg-primary/10 hover:text-primary"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    lembrarOrigem(item.id);
                                    navigate(`/recebimento/conferencia/${item.id}`, {
                                      state: { fromId: item.id },
                                    });
                                  }}
                                >
                                  {idsComRascunho.has(item.id)
                                    ? t("fluxo.lista.retomar")
                                    : item.status === "divergencia"
                                      ? "Resolver Divergência"
                                      : "Continuar"}
                                  <ChevronRight className="ml-1 h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <div className="rounded-xl border border-border/20 bg-muted/30 px-3 py-1.5 text-right">
                          <p
                            className={cn(
                              "text-sm font-black tracking-tight",
                              temDivergencia ? "text-destructive" : "text-foreground"
                            )}
                          >
                            {contado} / {qtdPedida}
                          </p>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase">
                            Unidades
                          </p>
                        </div>

                        {temDivergencia && (
                          <div className="flex items-center gap-1 rounded-full border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-[10px] font-black text-destructive">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            {contado - qtdPedida > 0 ? "+" : ""}
                            {contado - qtdPedida} UN
                          </div>
                        )}

                        {item.data_recebimento && (
                          <p className="mt-1 text-[10px] font-medium text-muted-foreground">
                            {formatDate(item.data_recebimento)}
                          </p>
                        )}
                      </div>

                      <div className="self-center rounded-full p-2 transition-colors group-hover:bg-primary/10">
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </BasePageTemplate>
    </AppLayout>
  );
}
