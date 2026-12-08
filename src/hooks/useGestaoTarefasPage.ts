import { useState, useMemo } from "react";
import { useTarefas } from "@/hooks/useTarefas";
import { toast } from "sonner";
import i18n from "@/i18n";
import { useDistribuicaoTarefas } from "@/hooks/useDistribuicaoTarefas";
import {
  TipoTarefa,
  StatusTarefa,
  PrioridadeTarefa,
  statusLabels,
  tipoLabels,
} from "@/types/tarefas";

// Colunas do quadro: qualquer destino fora desta lista é recusado.
const COLUNAS_KANBAN = ["pendente", "atribuida", "em_andamento", "concluida"] as const;

export function useGestaoTarefasPage() {
  const {
    tarefas,
    isLoading,
    error,
    refetch,
    createTarefa,
    iniciarTarefa,
    completarTarefa,
    atualizarStatus,
  } = useTarefas();
  const safeTarefas = tarefas ?? [];
  const distribuicao = useDistribuicaoTarefas();

  const [searchTerm, setSearchTerm] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  // "todos" | "sem_operador" | id de um operador
  const [filtroOperador, setFiltroOperador] = useState<string>("todos");
  const [showDistribuir, setShowDistribuir] = useState(false);
  const [showNovaTarefa, setShowNovaTarefa] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [novaTarefa, setNovaTarefa] = useState({
    tipo: "separacao" as TipoTarefa,
    descricao: "",
    prioridade: "media" as PrioridadeTarefa,
    quantidade: 0,
  });

  const stats = useMemo(
    () => ({
      total: safeTarefas.length,
      pendentes: safeTarefas.filter((t: any) => t.status === "pendente").length,
      emAndamento: safeTarefas.filter((t: any) => t.status === "em_andamento").length,
      concluidas: safeTarefas.filter((t: any) => t.status === "concluida").length,
    }),
    [safeTarefas]
  );

  const tarefasFiltradas = useMemo(() => {
    return safeTarefas.filter((t: any) => {
      const matchSearch =
        searchTerm === "" || t.instrucoes?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = filtroStatus === "todos" || t.status === filtroStatus;
      const matchTipo = filtroTipo === "todos" || t.tipo === filtroTipo;
      const matchOperador =
        filtroOperador === "todos" ||
        (filtroOperador === "sem_operador" ? !t.operador_id : t.operador_id === filtroOperador);
      return matchSearch && matchStatus && matchTipo && matchOperador;
    });
  }, [safeTarefas, searchTerm, filtroStatus, filtroTipo, filtroOperador]);

  // Mesmo critério da edge na distribuição automática: pendente e sem operador.
  const semOperadorPendentes = useMemo(
    () => safeTarefas.filter((t: any) => t.status === "pendente" && !t.operador_id).length,
    [safeTarefas]
  );

  // Nome do responsável vem de `profiles` para QUALQUER operador_id das tarefas (inclui
  // admin/supervisor); sem nome, rótulo neutro — nunca o UUID.
  const nomeOperador = (id: string | null | undefined): string | null =>
    id
      ? (distribuicao.responsaveis[id] ??
        distribuicao.operadores.find((o) => o.id === id)?.nome ??
        i18n.t("distribuicaoTarefas.responsavel"))
      : null;

  // Opções do filtro por operador: todo responsável presente nas tarefas + operadores elegíveis.
  const opcoesResponsavel = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const o of distribuicao.operadores) mapa.set(o.id, o.nome ?? "");
    for (const [id, nome] of Object.entries(distribuicao.responsaveis)) {
      if (nome || !mapa.has(id)) mapa.set(id, nome ?? "");
    }
    const neutro = i18n.t("distribuicaoTarefas.responsavel");
    return [...mapa.entries()]
      .map(([id, nome]) => ({ id, nome: nome || neutro }))
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [distribuicao.operadores, distribuicao.responsaveis]);

  const COLORS = [
    "hsl(var(--primary))",
    "hsl(142, 76%, 36%)",
    "hsl(38, 92%, 50%)",
    "hsl(0, 84%, 60%)",
    "hsl(221, 83%, 53%)",
  ];

  const dadosStatus = useMemo(() => {
    return Object.entries(statusLabels)
      .map(([status, label], i) => ({
        name: label,
        value: safeTarefas.filter((t: any) => t.status === status).length,
        color: COLORS[i % COLORS.length],
      }))
      .filter((d) => d.value > 0);
  }, [safeTarefas]);

  const dadosTipo = useMemo(() => {
    return Object.entries(tipoLabels)
      .map(([tipo, label]) => ({
        tipo: label,
        quantidade: safeTarefas.filter((t: any) => t.tipo === tipo).length,
      }))
      .filter((d) => d.quantidade > 0);
  }, [safeTarefas]);

  const handleCriarTarefa = async () => {
    if (!novaTarefa.descricao) {
      toast.error("Descrição é obrigatória");
      return;
    }
    setSubmitting(true);
    try {
      await createTarefa.mutateAsync({
        tipo: novaTarefa.tipo,
        instrucoes: novaTarefa.descricao,
        prioridade: novaTarefa.prioridade,
        quantidade: novaTarefa.quantidade || 1,
      });
      setShowNovaTarefa(false);
      setNovaTarefa({ tipo: "separacao", descricao: "", prioridade: "media", quantidade: 0 });
      toast.success("Tarefa criada com sucesso");
    } catch {
      toast.error("Erro ao criar tarefa");
    } finally {
      setSubmitting(false);
    }
  };

  const handleIniciar = async (id: string) => {
    try {
      await iniciarTarefa.mutateAsync(id);
      toast.success("Tarefa iniciada");
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível iniciar a tarefa");
    }
  };

  // Arrastar no kanban persiste a coluna de destino (antes o quadro só mudava na tela).
  const handleMover = async (id: string, novaColuna: string) => {
    if (!(COLUNAS_KANBAN as readonly string[]).includes(novaColuna)) {
      toast.error(`Coluna desconhecida: ${novaColuna}`);
      return;
    }
    try {
      await atualizarStatus.mutateAsync({
        id,
        status: novaColuna as (typeof COLUNAS_KANBAN)[number],
      });
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível mover a tarefa");
    }
  };

  const handleConcluir = async (id: string) => {
    try {
      await completarTarefa.mutateAsync(id);
      toast.success("Tarefa concluída");
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Erro ao concluir tarefa");
    }
  };

  return {
    isLoading,
    isError: !!error,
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
  };
}
