import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { ActionBar } from "@/components/layout/ActionBar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ListChecks,
  Package,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Scan,
  Loader2,
  Clock,
  Play,
  ChevronRight,
  Search,
  Navigation2,
  Mic,
  SkipForward,
  Ban,
  MicOff,
} from "lucide-react";
import { usePicking } from "../hooks/usePicking";
import { ExcecaoPickingDialog, type ModoExcecaoPicking } from "../components/ExcecaoPickingDialog";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import type { PickingTask } from "../hooks/usePicking";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/AsyncStates";
import { LeaveGuard } from "@/components/common/LeaveGuard";
import { ProximoItemFila } from "@/components/common/ProximoItemFila";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BarcodeScanner } from "@/components/scanner/BarcodeScanner";
import { flowFinish, flowStart } from "@/lib/flowTelemetry";
import { toast } from "sonner";

/**
 * Chave de rota de coleta: zona, depois corredor/nivel do codigo de posicao ("A-01-02-03").
 * Os trechos numericos sao zerados a esquerda para "2" nao vir depois de "10".
 */
function chaveRota(tarefa: PickingTask): string {
  const codigo = tarefa.posicao_origem_codigo ?? "";
  const partes = codigo.split(/[-._/\s]+/).filter(Boolean);
  const zona = (tarefa.zona || partes[0] || "zzz").toUpperCase();
  const trilha = partes
    .slice(1)
    .map((parte) => (/^\d+$/.test(parte) ? parte.padStart(6, "0") : parte.toUpperCase()))
    .join("-");
  return `${zona}|${trilha}|${codigo.toUpperCase()}`;
}

/** Status em que a tarefa ainda precisa ser executada; o resto sai da fila do separador. */
const STATUS_VIVOS = new Set(["pendente", "atribuida", "em_andamento", "atrasada"]);

const PESO_PRIORIDADE: Record<string, number> = {
  critica: 0,
  urgente: 0,
  alta: 1,
  media: 2,
  normal: 2,
  baixa: 3,
};

function pesoPrioridade(prioridade: string): number {
  return PESO_PRIORIDADE[prioridade?.toLowerCase()] ?? 2;
}

export default function PickingPage() {
  const navigate = useNavigate();
  const { taskId } = useParams<{ taskId: string }>();
  const { t } = useTranslation();
  const {
    tasks,
    isLoading,
    error,
    refetch,
    startTask,
    finishTask,
    cancelTask,
    skipTask,
    isUpdating,
    isExcecao,
  } = usePicking({ enableRealtime: true });
  const [scannedCode, setScannedCode] = useState("");
  const [confirmQty, setConfirmQty] = useState<number | "">("");
  const [searchTerm, setSearchTerm] = useState("");
  const [concluida, setConcluida] = useState(false);
  const [scannerAberto, setScannerAberto] = useState(false);
  const [divergenciaAberta, setDivergenciaAberta] = useState(false);
  const [excecao, setExcecao] = useState<ModoExcecaoPicking | null>(null);
  const {
    transcript,
    isListening,
    start: startVoice,
    stop: stopVoice,
    isSupported: isSpeechSupported,
  } = useSpeechRecognition();

  // Preenche o scan com o que foi ditado enquanto escuta
  useEffect(() => {
    if (transcript.trim()) {
      setScannedCode(transcript.trim());
      stopVoice();
    }
  }, [transcript, stopVoice]);

  // Ordena a fila pela rota de coleta (zona, corredor) dentro de cada faixa de prioridade: a
  // query do servico so ordena `prioridade` em texto descendente
  // (`pickingService.ts:17`), o que embaralhava a caminhada pelo armazem.
  const filteredTasks = useMemo(() => {
    const termo = searchTerm.toLowerCase();
    return (tasks as PickingTask[])
      .filter(
        (tarefa) =>
          STATUS_VIVOS.has(tarefa.status) &&
          (tarefa.produto_nome?.toLowerCase().includes(termo) ||
            tarefa.posicao_origem_codigo?.toLowerCase().includes(termo) ||
            tarefa.produto_id?.toLowerCase().includes(termo))
      )
      .sort((a, b) => {
        const porPrioridade = pesoPrioridade(a.prioridade) - pesoPrioridade(b.prioridade);
        if (porPrioridade !== 0) return porPrioridade;
        return chaveRota(a).localeCompare(chaveRota(b));
      });
  }, [tasks, searchTerm]);

  // A tela de execucao agora vem da URL (`/picking/:taskId`): antes era estado local, entao
  // recarregar ou compartilhar o link devolvia a lista e o Voltar do navegador saia do modulo.
  const activeTask = useMemo(
    () =>
      taskId ? ((tasks as PickingTask[]).find((tarefa) => tarefa.id === taskId) ?? null) : null,
    [tasks, taskId]
  );

  const proximaTarefa = useMemo(
    () => filteredTasks.find((tarefa) => tarefa.id !== taskId) ?? null,
    [filteredTasks, taskId]
  );

  // Zera o formulario ao trocar de tarefa (a tela nao e mais desmontada entre itens).
  useEffect(() => {
    setScannedCode("");
    setConfirmQty("");
    setConcluida(false);
    if (taskId) flowStart("picking", taskId);
  }, [taskId]);

  const handleStartTask = async (task: PickingTask) => {
    try {
      await startTask(task.id);
      navigate(`/picking/${task.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao iniciar tarefa");
    }
  };

  const isScannedCodeFromTask = useMemo(() => {
    if (!activeTask || !scannedCode.trim()) return false;
    const code = scannedCode.trim().toLowerCase();
    // F282: o codigo da posicao identifica o ENDERECO, nao o produto. Aceita-lo aqui deixava o
    // operador "validar" a coleta escaneando a etiqueta da estante, ou seja, nunca conferia nada.
    const candidates = [activeTask.produto_sku, activeTask.produto_barcode, activeTask.produto_id]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());
    return candidates.includes(code);
  }, [activeTask, scannedCode]);

  const temDivergencia =
    activeTask != null && confirmQty !== "" && Number(confirmQty) !== activeTask.quantidade;

  // F124: um clique duplo (ou a fila de toques do coletor) disparava duas chamadas da RPC. A
  // primeira concluia a tarefa; a segunda achava a tarefa ja concluida, voltava erro e a tela
  // exibia "falhou" uma coleta que havia sido gravada. A trava fica sincrona (ref), porque o
  // estado do React nao atualiza entre dois cliques do mesmo lote.
  const gravando = useRef(false);
  const [salvando, setSalvando] = useState(false);

  const gravarColeta = useCallback(async () => {
    if (!activeTask || gravando.current) return;
    gravando.current = true;
    setSalvando(true);
    const qty = Number(confirmQty);
    try {
      await finishTask(activeTask.id, qty);
      flowFinish(
        "picking",
        activeTask.id,
        qty === activeTask.quantidade ? "completo" : "divergente"
      );
      if (qty === activeTask.quantidade) {
        toast.success("Picking concluído com sucesso!");
      } else {
        toast.warning(
          t("fluxo.picking.divergenciaRegistrada", { coletado: qty, pedido: activeTask.quantidade })
        );
      }
      setConcluida(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao concluir picking");
    } finally {
      gravando.current = false;
      setSalvando(false);
    }
  }, [activeTask, confirmQty, finishTask, t]);

  const handleConfirm = useCallback(async () => {
    if (!activeTask) return;

    const qty = Number(confirmQty);
    if (!Number.isInteger(qty) || qty <= 0) {
      // F283: fracionado nao cabe em `tarefas.quantidade` (integer) e a RPC estouraria.
      toast.error(t("fluxo.picking.quantidadeInteira"));
      return;
    }

    // F118: nao existe picking maior que o pedido. Antes o campo aceitava 999999 numa tarefa de
    // 10 e a coleta ia assim para a RPC; agora quem tem peca a mais usa a baixa por divergencia.
    if (qty > activeTask.quantidade) {
      toast.error(
        t("fluxo.picking.excessoColeta", {
          pedido: activeTask.quantidade,
          coletado: qty,
        })
      );
      return;
    }

    if (!isScannedCodeFromTask) {
      toast.error("Código escaneado não corresponde ao produto da tarefa");
      return;
    }

    // Quantidade diferente da pedida nao e mais gravada em silencio: ou o operador corrige,
    // ou confirma que esta registrando divergencia (`activeTask.quantidade` e o esperado).
    if (qty !== activeTask.quantidade) {
      setDivergenciaAberta(true);
      return;
    }

    await gravarColeta();
  }, [activeTask, confirmQty, gravarColeta, isScannedCodeFromTask]);

  const irParaProxima = useCallback(() => {
    if (proximaTarefa) navigate(`/picking/${proximaTarefa.id}`, { replace: true });
  }, [navigate, proximaTarefa]);

  const confirmarExcecao = async (modo: ModoExcecaoPicking, motivo: string) => {
    if (!activeTask) return;
    try {
      if (modo === "cancelar") await cancelTask(activeTask.id, motivo);
      else await skipTask(activeTask.id, motivo);
      setExcecao(null);
      navigate("/picking", { replace: true });
    } catch {
      // o hook ja mostrou o erro da RPC no toast; o dialogo fica aberto para tentar de novo
    }
  };

  if (activeTask) {
    return (
      <AppLayout title="Executando Picking" showBack>
        <PageTransition>
          {/* U-123: protege o que foi digitado (F5/fechar aba) enquanto a coleta nao e gravada. */}
          <LeaveGuard hasChanges={!concluida && (scannedCode.trim() !== "" || confirmQty !== "")} />
          <div className="space-y-6 p-4 md:p-6">
            {/* U-007: o "Voltar para lista" daqui duplicava o botao do AppLayout (`showBack`). */}
            <Card className="border-primary bg-primary/5">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="outline" className="mb-2">
                      TAREFA EM ANDAMENTO
                    </Badge>
                    <CardTitle>{activeTask.produto_nome}</CardTitle>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Posição</p>
                    <p className="font-mono text-lg font-bold">
                      {activeTask.posicao_origem_codigo}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center gap-2">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Package className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Quantidade Solicitada</p>
                    <p className="text-2xl font-bold">{activeTask.quantidade} unidades</p>
                  </div>
                </div>

                <div className="space-y-4 border-t pt-4">
                  <div className="space-y-2">
                    <label htmlFor="validar-produto-scan" className="text-sm font-medium">
                      Validar Produto (Scan)
                    </label>
                    <div className="flex gap-2">
                      <Input
                        id="validar-produto-scan"
                        placeholder="Escaneie o código do produto"
                        value={scannedCode}
                        onChange={(e) => setScannedCode(e.target.value)}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-11 w-11"
                        aria-label={t("fluxo.picking.abrirScanner")}
                        onClick={() => setScannerAberto(true)}
                      >
                        <Scan className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-11 w-11"
                        onClick={isListening ? stopVoice : startVoice}
                        disabled={!isSpeechSupported}
                        title={
                          isSpeechSupported
                            ? "Validar por voz"
                            : "Voz não suportada neste navegador"
                        }
                      >
                        {isListening ? (
                          <MicOff className="h-4 w-4 text-destructive" />
                        ) : (
                          <Mic className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {scannedCode.trim() && (
                      <p
                        className={
                          isScannedCodeFromTask
                            ? "text-xs font-medium text-success"
                            : "text-xs font-medium text-destructive"
                        }
                      >
                        {isScannedCodeFromTask
                          ? "Código confere com o produto da tarefa"
                          : `Código não confere. Esperado: ${
                              activeTask.produto_sku ||
                              activeTask.produto_barcode ||
                              activeTask.produto_id
                            }`}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="quantidade-coletada" className="text-sm font-medium">
                      Quantidade Coletada
                    </label>
                    <Input
                      id="quantidade-coletada"
                      type="number"
                      placeholder="Informe a quantidade"
                      // F283: `tarefas.quantidade` e `estoque_posicao.quantidade` sao INTEGER no banco.
                      // A tela aceitava 2.5 e a RPC estourava no meio da transacao; o coletor agora
                      // so consegue digitar inteiro, e a trava abaixo impede valor fracionado colado.
                      min={1}
                      max={activeTask.quantidade}
                      step={1}
                      inputMode="numeric"
                      value={confirmQty}
                      onChange={(e) => {
                        if (e.target.value === "") {
                          setConfirmQty("");
                          return;
                        }
                        const n = Number(e.target.value);
                        setConfirmQty(Number.isFinite(n) ? Math.trunc(n) : "");
                      }}
                    />
                    {temDivergencia && (
                      <p className="text-xs font-medium text-destructive">
                        {t("fluxo.picking.avisoDivergencia", {
                          pedido: activeTask.quantidade,
                        })}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <ActionBar>
              {concluida ? (
                // U-138: sai da coleta direto para o proximo item da fila, sem voltar a lista.
                <ProximoItemFila
                  descricaoProximo={
                    proximaTarefa
                      ? `${proximaTarefa.posicao_origem_codigo ?? ""} · ${proximaTarefa.produto_nome ?? ""}`.trim()
                      : null
                  }
                  onProximo={irParaProxima}
                  onVoltarLista={() => navigate("/picking", { replace: true })}
                />
              ) : (
                <>
                  <div className="mb-2 flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setExcecao("pular")}
                      disabled={isUpdating || isExcecao}
                    >
                      <SkipForward className="mr-2 h-4 w-4" />
                      {t("fluxo.picking.excecao.botaoPular")}
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 text-destructive"
                      onClick={() => setExcecao("cancelar")}
                      disabled={isUpdating || isExcecao}
                    >
                      <Ban className="mr-2 h-4 w-4" />
                      {t("fluxo.picking.excecao.botaoCancelar")}
                    </Button>
                  </div>
                  <Button
                    className="h-12 w-full text-lg"
                    onClick={handleConfirm}
                    disabled={!confirmQty || !isScannedCodeFromTask || isUpdating || salvando}
                  >
                    {isUpdating || salvando ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />{" "}
                        {t("picking.confirmandoColeta", "Confirmando...")}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="mr-2 h-5 w-5" />{" "}
                        {t("picking.confirmarColeta", "Confirmar Coleta")}
                      </>
                    )}
                  </Button>
                </>
              )}
            </ActionBar>
          </div>

          <Dialog open={scannerAberto} onOpenChange={setScannerAberto}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("fluxo.picking.tituloScanner")}</DialogTitle>
                <DialogDescription>
                  {t("fluxo.picking.descricaoScanner", {
                    esperado:
                      activeTask.produto_sku || activeTask.produto_barcode || activeTask.produto_id,
                  })}
                </DialogDescription>
              </DialogHeader>
              <BarcodeScanner
                autoStart
                onScan={(codigo) => {
                  setScannedCode(codigo);
                  setScannerAberto(false);
                }}
              />
            </DialogContent>
          </Dialog>

          <ConfirmationDialog
            open={divergenciaAberta}
            onOpenChange={setDivergenciaAberta}
            variant="warning"
            title={t("fluxo.picking.tituloDivergencia")}
            description={t("fluxo.picking.descricaoDivergencia", {
              coletado: Number(confirmQty),
              pedido: activeTask.quantidade,
            })}
            confirmLabel={t("fluxo.picking.confirmarDivergencia")}
            cancelLabel={t("fluxo.picking.corrigirQuantidade")}
            onConfirm={async () => {
              setDivergenciaAberta(false);
              await gravarColeta();
            }}
          />
          <ExcecaoPickingDialog
            modo={excecao}
            produtoNome={activeTask.produto_nome}
            carregando={isExcecao}
            onConfirmar={confirmarExcecao}
            onFechar={() => setExcecao(null)}
          />
        </PageTransition>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Lista de Picking" showBack>
      <PageTransition>
        <div className="space-y-6 p-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="relative w-full md:w-96">
              <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label="Buscar por produto ou posição"
                placeholder="Buscar por produto ou posição..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex w-full gap-2 md:w-auto">
              <Badge variant="secondary" className="px-3 py-1">
                {t("fluxo.picking.tarefasVivas", { total: filteredTasks.length })}
              </Badge>
            </div>
          </div>

          {error ? (
            <ErrorState
              message="Não foi possível carregar as tarefas de picking."
              onRetry={() => refetch()}
            />
          ) : isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTasks.map((task: PickingTask, indice: number) => (
                <Card key={task.id} className="transition-colors hover:border-primary/50">
                  <CardContent className="p-4">
                    <div className="mb-3 flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge
                            className={
                              task.prioridade === "urgente" || task.prioridade === "critica"
                                ? "bg-destructive"
                                : task.prioridade === "alta"
                                  ? "bg-warning"
                                  : "bg-primary"
                            }
                          >
                            {task.prioridade.toUpperCase()}
                          </Badge>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {t(`fluxo.picking.status.${task.status}`, {
                              defaultValue: task.status,
                            })}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold">{task.produto_nome}</h3>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Posição</p>
                        <p className="text-md font-mono font-bold text-primary">
                          {task.posicao_origem_codigo}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="text-xs tracking-wider text-muted-foreground uppercase">
                            Quantidade
                          </p>
                          <p className="text-xl font-bold">{task.quantidade}</p>
                        </div>
                        <div className="h-8 w-px bg-border" />
                        <div>
                          <p className="text-xs tracking-wider text-muted-foreground uppercase">
                            Zona
                          </p>
                          <p className="text-sm font-medium">{task.zona || "Geral"}</p>
                        </div>
                      </div>

                      <Button size="sm" onClick={() => handleStartTask(task)}>
                        Iniciar <Play className="ml-2 h-3 w-3" />
                      </Button>
                    </div>

                    {/* U-148: proxima parada da rota, para o operador encadear a caminhada. */}
                    {filteredTasks[indice + 1]?.posicao_origem_codigo && (
                      <p className="mt-3 flex items-center gap-1 border-t pt-2 text-xs text-muted-foreground">
                        <Navigation2 aria-hidden="true" className="h-3 w-3" />
                        {t("fluxo.picking.proximaPosicao", {
                          posicao: filteredTasks[indice + 1].posicao_origem_codigo,
                        })}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}

              {filteredTasks.length === 0 && (
                <div className="py-20 text-center">
                  <ListChecks className="mx-auto mb-4 h-16 w-16 text-muted-foreground opacity-20" />
                  <p className="text-lg font-medium text-muted-foreground">Tudo limpo por aqui!</p>
                  <p className="text-sm text-muted-foreground">
                    Nenhuma tarefa de picking pendente.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </PageTransition>
    </AppLayout>
  );
}
