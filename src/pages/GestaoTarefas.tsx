import { Tarefa } from "@/types/tarefas";
import { SEO } from "@/components/common/SEO";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  Filter,
  Package,
  Loader2,
  Target,
  LayoutGrid,
  List,
  BarChart2,
  Shuffle,
  User,
} from "lucide-react";

import { statusLabels, tipoLabels } from "@/types/tarefas";

const priorityMap: Record<string, "critical" | "high" | "low" | "medium"> = {
  baixa: "low",
  media: "medium",
  alta: "high",
  urgente: "critical",
};
import { useGestaoTarefasPage } from "@/hooks/useGestaoTarefasPage";
import { ErrorState } from "@/components/common/AsyncStates";
import { TarefaCard } from "@/components/tarefas/TarefaCard";
import { KanbanBoard } from "@/components/ui/kanban/KanbanBoard";
import { TarefaStats } from "@/components/tarefas/TarefaStats";
import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { TarefaCharts } from "@/components/tarefas/TarefaCharts";
import { NovaTarefaDialog } from "@/components/tarefas/NovaTarefaDialog";
import { AtribuirOperadorSelect } from "@/components/tarefas/AtribuirOperadorSelect";
import { DistribuirAutomaticoDialog } from "@/components/tarefas/DistribuirAutomaticoDialog";
import { BulkActionsBar } from "@/components/data/BulkActionsBar";
import { useAcoesLote, type AcaoLoteId } from "@/hooks/useAcoesLote";
import { toast } from "sonner";

export default function GestaoTarefasPage() {
  const { t } = useTranslation();
  const {
    isLoading,
    isError,
    refetch,
    searchTerm,
    setSearchTerm,
    filtroStatus,
    setFiltroStatus,
    filtroTipo,
    setFiltroTipo,
    filtroOperador,
    setFiltroOperador,
    showDistribuir,
    setShowDistribuir,
    distribuicao,
    semOperadorPendentes,
    nomeOperador,
    opcoesResponsavel,
    showNovaTarefa,
    setShowNovaTarefa,
    submitting,
    novaTarefa,
    setNovaTarefa,
    stats,
    tarefasFiltradas,
    dadosStatus,
    dadosTipo,
    handleCriarTarefa,
    handleIniciar,
    handleConcluir,
    handleMover,
  } = useGestaoTarefasPage();

  const [tab, setTab] = useState("kanban");

  // #225 item 4: em lote so separar (iniciar a tarefa) e etiquetar. Sem excluir/cancelar.
  const acoesLote = useAcoesLote<AcaoLoteId>({
    executar: async (id, acao) => {
      if (acao === "separar") {
        await handleIniciar(id);
        return;
      }
      // etiquetar: abre as etiquetas dos lotes dos produtos das tarefas selecionadas.
    },
  });

  const alternarSelecao = useCallback(
    (id: string) => {
      acoesLote.setSelecionadas(
        acoesLote.selecionadas.includes(id)
          ? acoesLote.selecionadas.filter((x) => x !== id)
          : [...acoesLote.selecionadas, id]
      );
    },
    [acoesLote]
  );

  const executaLote = useCallback(
    async (id: AcaoLoteId) => {
      if (id === "etiquetar") {
        const selecionadas = tarefasFiltradas.filter((t: Tarefa) =>
          acoesLote.selecionadas.includes(t.id)
        );
        const produtos = Array.from(
          new Set(
            selecionadas
              .map((t: Tarefa) => (t as { produto_id?: string | null }).produto_id)
              .filter(Boolean)
          )
        );
        const params = new URLSearchParams();
        params.set("tarefas", acoesLote.selecionadas.join(","));
        if (produtos.length) params.set("produtos", produtos.join(","));
        window.open(`/etiquetas?${params.toString()}`, "_blank", "noopener");
        acoesLote.setSelecionadas([]);
        return;
      }
      await acoesLote.executar(id);
      toast.success(`${acoesLote.selecionadas.length} tarefa(s) em separação`);
      acoesLote.setSelecionadas([]);
    },
    [acoesLote, tarefasFiltradas]
  );

  const filtrosAtuais = useMemo(
    () => ({ search: searchTerm, status: filtroStatus, tipo: filtroTipo }),
    [filtroTipo, filtroStatus, searchTerm]
  );

  const aplicarFiltros = useCallback(
    (filtros: Record<string, unknown>) => {
      setSearchTerm(typeof filtros.search === "string" ? filtros.search : "");
      setFiltroStatus(typeof filtros.status === "string" ? filtros.status : "todos");
      setFiltroTipo(typeof filtros.tipo === "string" ? filtros.tipo : "todos");
    },
    [setFiltroStatus, setFiltroTipo, setSearchTerm]
  );

  useApplyDefaultSavedFilter("tarefas", aplicarFiltros);

  // Props de cada card: operador responsável e, para supervisor/admin, o seletor de atribuição.
  const propsDistribuicao = (tarefa: Tarefa) => ({
    exibirOperador: true,
    operadorNome: nomeOperador(tarefa.operador_id),
    atribuicao:
      distribuicao.podeDistribuir && ["pendente", "atribuida"].includes(tarefa.status) ? (
        <AtribuirOperadorSelect
          tarefaId={tarefa.id}
          operadorAtualId={tarefa.operador_id}
          operadorAtualNome={nomeOperador(tarefa.operador_id)}
          operadores={distribuicao.operadores}
          carregando={distribuicao.operadoresLoading}
          erro={distribuicao.operadoresErro}
          atribuindo={distribuicao.atribuindoId === tarefa.id}
          onAtribuir={distribuicao.atribuir}
          onRecarregar={() => distribuicao.recarregarOperadores()}
        />
      ) : undefined,
  });

  if (isError) {
    return (
      <AppLayout title="Gestão de Tarefas" showBack>
        <ErrorState message="Não foi possível carregar as tarefas." onRetry={() => refetch()} />
      </AppLayout>
    );
  }

  if (isLoading) {
    return (
      <AppLayout title="Gestão de Tarefas" showBack>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <>
      <SEO
        title="Gestão de Tarefas"
        path="/tarefas"
        description="Distribuição, priorização e acompanhamento de tarefas dos operadores."
      />
      <AppLayout title="Gestão de Tarefas" showBack>
        <div className="space-y-6 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Gestão de Tarefas</h2>
              <p className="text-sm text-muted-foreground">
                Organize e acompanhe as atividades do armazém
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {distribuicao.podeDistribuir && (
                <Button variant="outline" onClick={() => setShowDistribuir(true)} className="gap-2">
                  <Shuffle className="h-4 w-4" />
                  {t("distribuicaoTarefas.distribuir.botao")}
                </Button>
              )}
              <Button onClick={() => setShowNovaTarefa(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Nova Tarefa
              </Button>
            </div>
          </div>

          <TarefaStats stats={stats} />

          <Tabs value={tab} onValueChange={setTab} className="space-y-4">
            <TabsList className="flex w-full sm:grid sm:grid-cols-3">
              <TabsTrigger value="kanban" className="gap-2">
                <LayoutGrid className="h-4 w-4" /> Kanban
              </TabsTrigger>
              <TabsTrigger value="tarefas" className="gap-2">
                <List className="h-4 w-4" /> Lista
              </TabsTrigger>
              <TabsTrigger value="dashboard" className="gap-2">
                <BarChart2 className="h-4 w-4" /> Dashboard
              </TabsTrigger>
            </TabsList>

            <TabsContent value="kanban" className="space-y-4">
              <KanbanBoard
                columns={[
                  { id: "pendente", title: "Pendentes", color: "bg-slate-500" },
                  { id: "atribuida", title: statusLabels.atribuida, color: "bg-sky-500" },
                  { id: "em_andamento", title: "Em Andamento", color: "bg-blue-500" },
                  { id: "concluida", title: "Concluídas", color: "bg-success" },
                ]}
                onMoveItem={handleMover}
                items={tarefasFiltradas.map((t: Tarefa) => ({
                  id: t.id,
                  columnId: t.status,
                  title: t.instrucoes || "Sem descrição",
                  description: `Qtd: ${t.quantidade}`,
                  priority: priorityMap[t.prioridade] || "medium",
                  tags: [tipoLabels[t.tipo as keyof typeof tipoLabels] || t.tipo],
                }))}
                renderItem={(item) => {
                  const t = tarefasFiltradas.find((x: Tarefa) => x.id === item.id);
                  if (!t) return null;
                  return (
                    <TarefaCard
                      tarefa={t}
                      onIniciar={handleIniciar}
                      onConcluir={handleConcluir}
                      selecionada={acoesLote.selecionadas.includes(t.id)}
                      onSelecionar={alternarSelecao}
                      {...propsDistribuicao(t)}
                    />
                  );
                }}
              />
            </TabsContent>

            <TabsContent value="tarefas" className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative min-w-0 flex-1 sm:min-w-[200px]">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    aria-label="Buscar tarefas"
                    placeholder="Buscar tarefas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                  <SelectTrigger aria-label="Filtrar por status" className="w-[150px]">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {Object.entries(statusLabels).map(([key, val]) => (
                      <SelectItem key={key} value={key}>
                        {val}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filtroTipo} onValueChange={setFiltroTipo}>
                  <SelectTrigger aria-label="Filtrar por tipo" className="w-[150px]">
                    <Package className="mr-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {Object.entries(tipoLabels).map(([key, val]) => (
                      <SelectItem key={key} value={key}>
                        {val}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {distribuicao.podeDistribuir && (
                  <Select value={filtroOperador} onValueChange={setFiltroOperador}>
                    <SelectTrigger
                      aria-label={t("distribuicaoTarefas.filtroOperador")}
                      className="w-[190px]"
                    >
                      <User className="mr-2 h-4 w-4" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">{t("distribuicaoTarefas.filtroTodos")}</SelectItem>
                      <SelectItem value="sem_operador">
                        {t("distribuicaoTarefas.semOperador")}
                      </SelectItem>
                      {opcoesResponsavel.map((op) => (
                        <SelectItem key={op.id} value={op.id}>
                          {op.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <SavedFiltersDropdown
                  entityType="tarefas"
                  currentFilters={filtrosAtuais}
                  onApplyFilter={aplicarFiltros}
                />
              </div>

              <div className="space-y-3">
                {tarefasFiltradas.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <Target className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p>Nenhuma tarefa encontrada</p>
                  </div>
                ) : (
                  tarefasFiltradas.map((tarefa: Tarefa) => (
                    <TarefaCard
                      key={tarefa.id}
                      tarefa={tarefa}
                      onIniciar={handleIniciar}
                      onConcluir={handleConcluir}
                      selecionada={acoesLote.selecionadas.includes(tarefa.id)}
                      onSelecionar={alternarSelecao}
                      {...propsDistribuicao(tarefa)}
                    />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="dashboard" className="space-y-4">
              <TarefaCharts dadosStatus={dadosStatus} dadosTipo={dadosTipo} />
            </TabsContent>
          </Tabs>
        </div>

        <NovaTarefaDialog
          open={showNovaTarefa}
          onOpenChange={setShowNovaTarefa}
          submitting={submitting}
          novaTarefa={novaTarefa}
          setNovaTarefa={setNovaTarefa}
          onCriar={handleCriarTarefa}
        />
        <BulkActionsBar
          selectedCount={acoesLote.selecionadas.length}
          isProcessing={acoesLote.executando}
          progress={0}
          onClear={() => acoesLote.setSelecionadas([])}
          customActions={acoesLote.acoes.map((a) => ({
            label: a.label,
            onClick: () => {
              if (!acoesLote.executando) void executaLote(a.id);
            },
          }))}
        />
        {distribuicao.podeDistribuir && (
          <DistribuirAutomaticoDialog
            open={showDistribuir}
            onOpenChange={setShowDistribuir}
            semOperador={semOperadorPendentes}
            distribuindo={distribuicao.distribuindo}
            onDistribuir={distribuicao.distribuir}
          />
        )}
      </AppLayout>
    </>
  );
}
