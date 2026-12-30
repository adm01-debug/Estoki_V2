import { OndasCharts } from "@/components/charts/WMSModuleCharts";
import { SEO } from "@/components/common/SEO";
import { exportRowsToCSV } from "@/lib/export";
import { NovoOndaDialog } from "@/components/ondas/NovoOndaDialog";
import { useWaveManagement, type WaveOrder } from "@/hooks/useWaveManagement";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { invokeFn } from "@/lib/edge/invoke";
import { useTranslation } from "react-i18next";
import { Download, Merge, Scissors } from "lucide-react";
import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorState } from "@/components/common/AsyncStates";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { motion, AnimatePresence } from "framer-motion";
import {
  Waves,
  Search,
  Plus,
  Filter,
  Play,
  CheckCircle2,
  RefreshCw,
  Ban,
  Clock,
  X,
  ListChecks,
  Loader2,
  Route,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ItemDaRota {
  sequencia: number;
  endereco: string;
  quantidade: number;
  sem_endereco: boolean;
}

interface RespostaOtimizacao {
  success: boolean;
  resumo: string;
  sem_endereco: number;
  sequence: ItemDaRota[];
  optimization: { improvement_pct: number };
}

/** O mesmo numero vai na previa do hook e na chamada da edge — se um mudar, muda o outro. */
const MAX_TAREFAS_POR_ONDA = 20;

interface RespostaPlanejamento {
  success: boolean;
  ondas_criadas: number;
  tarefas_alocadas?: number;
  mensagem?: string;
}

const statusConfig: Record<
  string,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  pendente: { label: "Pendente", variant: "outline", icon: Clock },
  em_andamento: { label: "Em Andamento", variant: "default", icon: Play },
  concluida: { label: "Concluída", variant: "secondary", icon: CheckCircle2 },
  cancelada: { label: "Cancelada", variant: "destructive", icon: X },
};

/** Tarefas de separacao que ainda nao tem onda — o universo que "Planejar" agrupa. */
async function fetchTarefasSemOnda(): Promise<WaveOrder[]> {
  const { linhas } = await buscarPaginado((de, ate) =>
    supabase
      .from("tarefas")
      .select("id, quantidade, prioridade, zona, created_at")
      .eq("tipo", "separacao")
      .in("status", ["pendente", "em_separacao"])
      .is("onda_id", null)
      .order("id")
      .range(de, ate)
  );
  return (linhas ?? []).map((t) => ({
    id: t.id,
    priority: (t.prioridade ?? "media") as WaveOrder["priority"],
    items: Number(t.quantidade) || 1,
    zone: t.zona ?? "",
    dueAt: new Date(t.created_at ?? Date.now()),
  }));
}

async function fetchOndas() {
  // O progresso da onda conta as tarefas vinculadas: lista truncada em 500 daria
  // progresso errado, entao as duas consultas leem o conjunto completo.
  const { linhas: data } = await buscarPaginado((de, ate) =>
    supabase
      .from("ondas_separacao")
      .select("*")
      .order("data_criacao", { ascending: false })
      .order("id")
      .range(de, ate)
  );

  // progresso vem das tarefas vinculadas (onda_id): a verdade esta em tarefas.status,
  // nao nos contadores desnormalizados de ondas_separacao
  const { linhas: tarefas } = await buscarPaginado((de, ate) =>
    supabase
      .from("tarefas")
      .select("onda_id, status")
      .not("onda_id", "is", null)
      .order("id")
      .range(de, ate)
  );

  const porOnda = new Map<string, { total: number; concluidas: number }>();
  for (const t of tarefas ?? []) {
    if (!t.onda_id) continue;
    const acc = porOnda.get(t.onda_id) ?? { total: 0, concluidas: 0 };
    acc.total += 1;
    if (t.status === "concluida") acc.concluidas += 1;
    porOnda.set(t.onda_id, acc);
  }

  return (data || []).map((o) => {
    const acc = porOnda.get(o.id);
    return {
      ...o,
      total_tarefas: acc?.total ?? o.total_tarefas ?? 0,
      tarefas_concluidas: acc?.concluidas ?? o.tarefas_concluidas ?? 0,
    };
  });
}

export default function OndasPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [planejando, setPlanejando] = useState(false);
  const [previaOndas, setPreviaOndas] = useState<{
    ondas: number;
    tarefas: number;
    porOnda: number[];
  } | null>(null);
  const [otimizandoId, setOtimizandoId] = useState<string | null>(null);
  const [dividindoId, setDividindoId] = useState<string | null>(null);
  const [splitDialog, setSplitDialog] = useState<{ id: string; codigo: string } | null>(null);
  const [novaCodigo, setNovaCodigo] = useState("");
  const [novaDescricao, setNovaDescricao] = useState("");
  const [fundindoId, setFundindoId] = useState<string | null>(null);
  const [mergeDialog, setMergeDialog] = useState<{ id: string; codigo: string } | null>(null);
  const [destinoId, setDestinoId] = useState("");
  const [rotaDialog, setRotaDialog] = useState<{
    codigo: string;
    itens: ItemDaRota[];
    ganhoPct: number;
    semEndereco: number;
  } | null>(null);
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    data: ondas = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["ondas-list"],
    queryFn: fetchOndas,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  const { data: tarefasSemOnda = [] } = useQuery({
    queryKey: ["tarefas-sem-onda"],
    queryFn: fetchTarefasSemOnda,
    staleTime: 1000 * 60,
  });
  // useWaveManagement monta a previa em memoria; quem grava de verdade e a edge
  // wave-planning (mesmo limite de 20 por onda), entao a previa e o retrato do
  // que vai acontecer — antes o botao criava ondas sem avisar quantas.
  const simuladorOndas = useWaveManagement(tarefasSemOnda);
  if (error) toast.error("Erro ao carregar ondas de separação");

  const reloadOndas = () => queryClient.invalidateQueries({ queryKey: ["ondas-list"] });

  const handleExportCSV = () => {
    const headers = [
      "Codigo",
      "Status",
      "Prioridade",
      "Descricao",
      "Zona",
      "Data Criacao",
      "Progresso",
    ];
    const rows = filtered.map((o) => {
      const progresso = o.total_tarefas
        ? Math.round(((o.tarefas_concluidas || 0) / o.total_tarefas) * 100)
        : 0;
      return [
        o.codigo,
        o.status,
        o.prioridade,
        o.descricao || "",
        o.zona_alvo || "",
        format(new Date(o.data_criacao), "yyyy-MM-dd HH:mm"),
        `${progresso}%`,
      ];
    });
    exportRowsToCSV(headers, rows, `ondas_estoki_${new Date().toISOString().split("T")[0]}`);
  };

  const filtered = useMemo(() => {
    return ondas.filter((o) => {
      const matchSearch =
        !search ||
        o.codigo.toLowerCase().includes(search.toLowerCase()) ||
        o.descricao?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "todos" || o.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [ondas, search, statusFilter]);

  const stats = useMemo(() => {
    const total = ondas.length;
    const pendentes = ondas.filter((o) => o.status === "pendente").length;
    const emAndamento = ondas.filter((o) => o.status === "em_andamento").length;
    const concluidas = ondas.filter((o) => o.status === "concluida").length;
    return { total, pendentes, emAndamento, concluidas };
  }, [ondas]);

  const handleIniciar = async (id: string) => {
    try {
      // F351: o vinculo das tarefas e a abertura da onda rodam numa unica
      // transacao no banco (iniciar_onda_separacao), que devolve quantas
      // tarefas de separacao pendentes entraram na onda.
      const { data, error: rpcError } = await (supabase.rpc as any)("iniciar_onda_separacao", {
        p_onda_id: id,
      });
      if (rpcError) throw rpcError;
      const totalTarefas = (data as number | null) ?? 0;
      toast.success(
        totalTarefas > 0
          ? `Onda iniciada com ${totalTarefas} tarefa(s) de separação`
          : "Onda iniciada sem tarefas de separação pendentes"
      );
      reloadOndas();
    } catch {
      toast.error("Erro ao iniciar onda");
    }
  };

  const sincronizarOnda = async (id: string) => {
    const { data, error: rpcError } = await (supabase.rpc as any)("sincronizar_onda_separacao", {
      p_onda_id: id,
    });
    if (rpcError) throw rpcError;
    return data as string;
  };

  const handleSincronizar = async (id: string) => {
    try {
      const status = await sincronizarOnda(id);
      toast.success(
        status === "concluida"
          ? "Onda concluída: todas as tarefas foram finalizadas"
          : "Progresso da onda atualizado"
      );
      reloadOndas();
    } catch {
      toast.error("Erro ao atualizar a onda");
    }
  };

  const handleConcluir = async (id: string) => {
    try {
      const status = await sincronizarOnda(id);
      if (status !== "concluida") {
        toast.error("Ainda há tarefas abertas nesta onda");
        reloadOndas();
        return;
      }
      toast.success("Onda concluída!");
      reloadOndas();
    } catch {
      toast.error("Erro ao concluir onda");
    }
  };

  const handleCancelar = async (id: string) => {
    try {
      const { error: rpcError } = await (supabase.rpc as any)("cancelar_onda_separacao", {
        p_onda_id: id,
      });
      if (rpcError) throw rpcError;
      toast.success("Onda cancelada");
      reloadOndas();
    } catch {
      toast.error("Erro ao cancelar onda");
    }
  };

  const abrirDividir = (id: string, codigo: string) => {
    setNovaCodigo(`${codigo}-B`);
    setNovaDescricao("");
    setSplitDialog({ id, codigo });
  };

  const handleDividir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!splitDialog || dividindoId) return;
    const codigoNova = novaCodigo.trim();
    if (codigoNova.length === 0) {
      toast.error("Informe o codigo da nova onda");
      return;
    }
    setDividindoId(splitDialog.id);
    try {
      const res = await invokeFn<
        Record<string, unknown>,
        {
          origem: { id: string; codigo: string; tarefas: number };
          nova: { id: string; codigo: string; tarefas: number };
          mantidas_por_ja_iniciadas: number;
        }
      >("wave-split", {
        onda_id: splitDialog.id,
        codigo_nova: codigoNova,
        ...(novaDescricao.trim() ? { descricao: novaDescricao.trim() } : {}),
      });
      toast.success(
        `Onda ${res.nova.codigo} criada com ${res.nova.tarefas} tarefa(s); ${res.origem.codigo} ficou com ${res.origem.tarefas}`
      );
      if (res.mantidas_por_ja_iniciadas > 0) {
        toast.info(
          `${res.mantidas_por_ja_iniciadas} tarefa(s) ja iniciada(s) permaneceram na onda original`
        );
      }
      setSplitDialog(null);
      reloadOndas();
    } catch {
      toast.error("Erro ao dividir a onda");
    } finally {
      setDividindoId(null);
    }
  };

  const ondasAbertas = useMemo(
    () => ondas.filter((o) => o.status === "pendente" || o.status === "em_andamento"),
    [ondas]
  );

  const abrirFundir = (id: string, codigo: string) => {
    setDestinoId("");
    setMergeDialog({ id, codigo });
  };

  const handleFundir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mergeDialog || fundindoId) return;
    if (!destinoId) {
      toast.error("Escolha a onda de destino");
      return;
    }
    setFundindoId(mergeDialog.id);
    try {
      const res = await invokeFn<
        Record<string, unknown>,
        {
          principal: { id: string; codigo: string; tarefas: number };
          secundaria: { id: string; codigo: string; status: string };
          tarefas_movidas: number;
        }
      >("wave-merge", {
        onda_principal_id: destinoId,
        onda_secundaria_id: mergeDialog.id,
      });
      toast.success(
        `${res.tarefas_movidas} tarefa(s) de ${res.secundaria.codigo} passaram para ${res.principal.codigo}, que agora tem ${res.principal.tarefas}`
      );
      setMergeDialog(null);
      reloadOndas();
    } catch {
      toast.error("Erro ao fundir as ondas");
    } finally {
      setFundindoId(null);
    }
  };

  const handleSimularPlanejamento = () => {
    const previstas = simuladorOndas.autoCreateWaves(MAX_TAREFAS_POR_ONDA);
    if (previstas.length === 0) {
      toast.info(t("ondas.planejar.vazio"));
      setPreviaOndas(null);
      return;
    }
    setPreviaOndas({
      ondas: previstas.length,
      tarefas: previstas.flat().length,
      porOnda: previstas.map((onda) => onda.length),
    });
  };

  const handlePlanejarOndas = async () => {
    setPlanejando(true);
    try {
      const res = await invokeFn<Record<string, unknown>, RespostaPlanejamento>("wave-planning", {
        max_tarefas_por_onda: MAX_TAREFAS_POR_ONDA,
      });
      if (res.ondas_criadas > 0) {
        toast.success(t("ondas.planejar.sucesso", { ondas: res.ondas_criadas }), {
          description: t("ondas.planejar.sucessoDesc", { tarefas: res.tarefas_alocadas ?? 0 }),
        });
        reloadOndas();
      } else {
        toast.info(t("ondas.planejar.vazio"));
      }
    } catch {
      toast.error(t("ondas.planejar.erro"));
      setPreviaOndas(null);
    } finally {
      setPlanejando(false);
    }
  };

  const handleOtimizarRota = async (id: string, codigo: string) => {
    setOtimizandoId(id);
    try {
      const res = await invokeFn<Record<string, unknown>, RespostaOtimizacao>("wave-optimize", {
        wave_id: id,
      });
      setRotaDialog({
        codigo,
        itens: res.sequence ?? [],
        ganhoPct: res.optimization?.improvement_pct ?? 0,
        semEndereco: res.sem_endereco ?? 0,
      });
      reloadOndas();
    } catch {
      toast.error(t("ondas.otimizar.erro"));
    } finally {
      setOtimizandoId(null);
    }
  };

  if (error) {
    return (
      <AppLayout title="Ondas de Separação" showBack>
        <ErrorState
          message="Não foi possível carregar as ondas de separação."
          onRetry={() => reloadOndas()}
        />
      </AppLayout>
    );
  }

  const acoesTopo = (
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2">
        <Download className="h-4 w-4" />
        <span>Exportar</span>
      </Button>
      <NovoOndaDialog onSuccess={reloadOndas} />
    </div>
  );

  if (loading) {
    return (
      <AppLayout title="Ondas de Separação" showBack rightAction={acoesTopo}>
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
        title="Ondas de Separação"
        path="/ondas"
        description="Planejamento e execução de ondas de picking otimizadas por rota e zona."
      />
      <AppLayout title="Ondas de Separação" showBack rightAction={acoesTopo}>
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
                      <Waves className="h-5 w-5 text-primary" />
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
                    <div className="rounded-lg bg-primary/10 p-2">
                      <Play className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-primary">{stats.emAndamento}</p>
                      <p className="text-xs text-muted-foreground">Em Andamento</p>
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
                      <p className="text-2xl font-bold text-success">{stats.concluidas}</p>
                      <p className="text-xs text-muted-foreground">Concluídas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Charts */}
            {ondas.length > 0 && <OndasCharts ondas={ondas} />}

            {/* Search & Filter */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Buscar onda"
                  placeholder="Buscar onda..."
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
              <Button
                variant="outline"
                onClick={previaOndas ? handlePlanejarOndas : handleSimularPlanejamento}
                disabled={planejando || tarefasSemOnda.length === 0}
                className="gap-2"
                title={
                  tarefasSemOnda.length === 0
                    ? "Nenhuma tarefa de separação pendente sem onda"
                    : previaOndas
                      ? `${previaOndas.tarefas} tarefa(s) em ${previaOndas.ondas} onda(s) — clique para gravar`
                      : `${tarefasSemOnda.length} tarefa(s) sem onda — clique para simular`
                }
              >
                {planejando ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="h-4 w-4" />
                )}
                <span className="sr-only sm:not-sr-only sm:inline">
                  {planejando
                    ? t("ondas.planejar.carregando")
                    : previaOndas
                      ? `${previaOndas.ondas} onda(s) · gravar`
                      : t("ondas.planejar.botao")}
                </span>
              </Button>
            </div>

            {previaOndas && (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed p-3 text-sm">
                <span className="font-medium">
                  Prévia: {previaOndas.tarefas} tarefa(s) em {previaOndas.ondas} onda(s)
                </span>
                <span className="text-muted-foreground">
                  ({previaOndas.porOnda.join(" · ")} por onda)
                </span>
                <Button size="sm" variant="ghost" onClick={() => setPreviaOndas(null)}>
                  <X className="mr-1 h-3 w-3" /> Cancelar
                </Button>
              </div>
            )}

            {/* Waves List */}
            <div className="space-y-3">
              {filtered.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Waves className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground">Nenhuma onda encontrada</p>
                  </CardContent>
                </Card>
              ) : (
                <AnimatePresence>
                  {filtered.map((onda, index) => {
                    const cfg = statusConfig[onda.status] || {
                      label: onda.status,
                      variant: "outline" as const,
                      icon: Clock,
                    };
                    const StatusIcon = cfg.icon;
                    const progresso = onda.total_tarefas
                      ? Math.round(((onda.tarefas_concluidas || 0) / onda.total_tarefas) * 100)
                      : 0;
                    return (
                      <motion.div
                        key={onda.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <Card className="transition-colors hover:border-primary/50">
                          <CardContent className="p-4">
                            <div className="mb-3 flex items-start justify-between gap-3">
                              <div>
                                <div className="mb-1 flex items-center gap-2">
                                  <p className="font-semibold">{onda.codigo}</p>
                                  <Badge variant={cfg.variant}>
                                    <StatusIcon className="mr-1 h-3 w-3" />
                                    {cfg.label}
                                  </Badge>
                                  {onda.prioridade === "urgente" && (
                                    <Badge variant="destructive">Urgente</Badge>
                                  )}
                                  {onda.prioridade === "alta" && (
                                    <Badge className="bg-warning text-warning-foreground">
                                      Alta
                                    </Badge>
                                  )}
                                </div>
                                {onda.descricao && (
                                  <p className="text-sm text-muted-foreground">{onda.descricao}</p>
                                )}
                                <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                                  {onda.zona_alvo && <span>Zona: {onda.zona_alvo}</span>}
                                  {onda.rota && <span>Rota: {onda.rota}</span>}
                                  <span>
                                    {format(new Date(onda.data_criacao), "dd/MM/yyyy HH:mm", {
                                      locale: ptBR,
                                    })}
                                  </span>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {(onda.status === "pendente" || onda.status === "em_andamento") && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1"
                                    disabled={otimizandoId === onda.id || !onda.total_tarefas}
                                    onClick={() => handleOtimizarRota(onda.id, onda.codigo)}
                                  >
                                    {otimizandoId === onda.id ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Route className="h-3 w-3" />
                                    )}
                                    {t("ondas.otimizar.botao")}
                                  </Button>
                                )}
                                {onda.status === "pendente" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1"
                                    onClick={() => abrirDividir(onda.id, onda.codigo)}
                                    disabled={!!dividindoId}
                                  >
                                    <Scissors className="h-3 w-3" /> {t("ondas.dividir.botao")}
                                  </Button>
                                )}
                                {(onda.status === "pendente" || onda.status === "em_andamento") && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1"
                                    onClick={() => abrirFundir(onda.id, onda.codigo)}
                                    disabled={!!fundindoId}
                                    title={t("ondas.fundir.tituloBotao")}
                                  >
                                    <Merge className="h-3 w-3" /> {t("ondas.fundir.botao")}
                                  </Button>
                                )}
                                {onda.status === "pendente" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1"
                                    onClick={() => handleIniciar(onda.id)}
                                  >
                                    <Play className="h-3 w-3" /> Iniciar
                                  </Button>
                                )}
                                {onda.status === "em_andamento" && (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="gap-1"
                                      onClick={() => handleSincronizar(onda.id)}
                                    >
                                      <RefreshCw className="h-3 w-3" /> Atualizar
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="gap-1"
                                      onClick={() => handleConcluir(onda.id)}
                                      disabled={(onda.total_tarefas ?? 0) === 0}
                                    >
                                      <CheckCircle2 className="h-3 w-3" /> Concluir
                                    </Button>
                                  </>
                                )}
                                {(onda.status === "pendente" || onda.status === "em_andamento") && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="gap-1 text-destructive hover:text-destructive"
                                    onClick={() => handleCancelar(onda.id)}
                                  >
                                    <Ban className="h-3 w-3" /> Cancelar
                                  </Button>
                                )}
                              </div>
                            </div>
                            {(onda.total_tarefas ?? 0) > 0 && (
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <ListChecks className="h-3 w-3" />{" "}
                                    {onda.tarefas_concluidas || 0}/{onda.total_tarefas} tarefas
                                  </span>
                                  <span>{progresso}%</span>
                                </div>
                                <Progress value={progresso} className="h-2" />
                              </div>
                            )}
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
        <Dialog
          open={splitDialog !== null}
          onOpenChange={(aberto) => !aberto && setSplitDialog(null)}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {t("ondas.dividir.titulo", { codigo: splitDialog?.codigo })}
              </DialogTitle>
              <DialogDescription>{t("ondas.dividir.descricao")}</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleDividir} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="onda-nova-codigo">{t("ondas.dividir.codigo")}</Label>
                <Input
                  id="onda-nova-codigo"
                  value={novaCodigo}
                  onChange={(e) => setNovaCodigo(e.target.value)}
                  maxLength={60}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onda-nova-descricao">{t("ondas.dividir.descricaoCampo")}</Label>
                <Textarea
                  id="onda-nova-descricao"
                  value={novaDescricao}
                  onChange={(e) => setNovaDescricao(e.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder={t("ondas.dividir.descricaoPlaceholder")}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setSplitDialog(null)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={!!dividindoId}>
                  {dividindoId ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                  {t("ondas.dividir.confirmar")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog
          open={rotaDialog !== null}
          onOpenChange={(aberto) => !aberto && setRotaDialog(null)}
        >
          <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {t("ondas.otimizar.titulo")} {rotaDialog?.codigo}
              </DialogTitle>
              <DialogDescription>{t("ondas.otimizar.descricao")}</DialogDescription>
            </DialogHeader>
            {rotaDialog && (
              <div className="space-y-3">
                <p className="text-sm">
                  {rotaDialog.ganhoPct > 0
                    ? t("ondas.otimizar.ganho", { pct: rotaDialog.ganhoPct })
                    : t("ondas.otimizar.semGanho")}
                </p>
                <ol className="space-y-1">
                  {rotaDialog.itens.map((item) => (
                    <li
                      key={`${item.sequencia}-${item.endereco}`}
                      className="flex items-center justify-between rounded-md border px-3 py-1.5 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <Badge variant="outline">{item.sequencia}</Badge>
                        {item.endereco}
                      </span>
                      <span className="text-muted-foreground">
                        {t("ondas.otimizar.quantidade", { qtd: item.quantidade })}
                      </span>
                    </li>
                  ))}
                </ol>
                {rotaDialog.semEndereco > 0 && (
                  <p className="text-xs text-muted-foreground">{t("ondas.otimizar.semEndereco")}</p>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
        <Dialog
          open={mergeDialog !== null}
          onOpenChange={(aberto) => !aberto && setMergeDialog(null)}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t("ondas.fundir.titulo", { codigo: mergeDialog?.codigo })}</DialogTitle>
              <DialogDescription>{t("ondas.fundir.descricao")}</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleFundir} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="onda-destino">{t("ondas.fundir.destino")}</Label>
                <Select value={destinoId} onValueChange={setDestinoId}>
                  <SelectTrigger id="onda-destino">
                    <SelectValue placeholder={t("ondas.fundir.escolha")} />
                  </SelectTrigger>
                  <SelectContent>
                    {ondasAbertas
                      .filter((o) => o.id !== mergeDialog?.id)
                      .map((o) => (
                        <SelectItem key={o.id} value={o.id}>
                          {o.codigo} — {o.status}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{t("ondas.fundir.somenteAbertas")}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setMergeDialog(null)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={!!fundindoId || !destinoId}>
                  {fundindoId ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                  {t("ondas.fundir.confirmar")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </AppLayout>
    </>
  );
}
