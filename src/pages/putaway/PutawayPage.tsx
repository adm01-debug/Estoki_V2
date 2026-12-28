import { lazy, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { ActionBar } from "@/components/layout/ActionBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowDownToLine,
  Package,
  MapPin,
  CheckCircle2,
  Scan,
  Clock,
  Play,
  ArrowLeft,
  Search,
  Box,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
const QRScanner = lazy(() =>
  import("@/components/scanner/QRScanner").then((m) => ({ default: m.QRScanner }))
);
import { CampoUnicoDialog } from "@/components/common/CampoUnicoDialog";
import { useAuth } from "@/contexts/AuthContext";
import { usePutaway, PutawayTask } from "@/hooks/usePutaway";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function PutawayPage() {
  const { t } = useTranslation();
  const { role } = useAuth();
  const podeCancelar = role === "admin" || role === "supervisor";
  const { tasks, isLoading, isFinishing, startTask, finishTask, cancelarTarefa, cancelando } =
    usePutaway();
  const [aCancelar, setACancelar] = useState<PutawayTask | null>(null);
  const [activeTask, setActiveTask] = useState<PutawayTask | null>(null);
  const [scannedLocation, setScannedLocation] = useState("");
  const [confirmQty, setConfirmQty] = useState<number | "">("");
  const [searchTerm, setSearchTerm] = useState("");
  const [scanOpen, setScanOpen] = useState(false);

  const filteredTasks = tasks.filter(
    (task) =>
      task.status !== "concluida" &&
      task.status !== "cancelada" &&
      (task.produto_nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.posicao_destino_codigo?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Sem o numero do banco a tarefa segue como executavel: quem decide e a conclusao.
  // Com parte das pecas na origem da para guardar essa parte.
  const semMaterial = (task: PutawayTask) => task.disponivel === 0;
  const incompleta = (task: PutawayTask) =>
    task.disponivel !== undefined && task.disponivel < task.quantidade;
  const grupos = [
    { chave: "daParaGuardar", tarefas: filteredTasks.filter((task) => !semMaterial(task)) },
    { chave: "semMaterial", tarefas: filteredTasks.filter(semMaterial) },
  ].filter((grupo) => grupo.tarefas.length > 0);

  const handleStartTask = (task: PutawayTask) => {
    startTask(task.id);
    setActiveTask(task);
  };

  const handleConfirm = () => {
    if (!activeTask) return;

    // Validação real do local: o destino precisa conferir com o sugerido
    if (scannedLocation !== activeTask.posicao_destino_codigo) {
      toast.error("Local escaneado diferente do sugerido. Verifique o destino antes de continuar.");
      return;
    }

    const qty = Number(confirmQty);
    if (!Number.isInteger(qty) || qty <= 0) {
      toast.error("Quantidade inválida");
      return;
    }

    // So fecha a tarefa quando o banco gravou: recusada, ela fica na tela com o motivo.
    finishTask(activeTask.id, qty, () => {
      setActiveTask(null);
      setScannedLocation("");
      setConfirmQty("");
      toast.success("Armazenamento concluído!");
    });
  };

  if (activeTask) {
    return (
      <AppLayout title="Executando Putaway" showBack>
        <PageTransition>
          <div className="space-y-6 p-4 md:p-6">
            <Button variant="ghost" onClick={() => setActiveTask(null)} className="mb-2">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirm();
              }}
            >
              <Card className="border-success bg-success/5">
                <CardHeader>
                  <Badge variant="outline" className="mb-2 w-fit">
                    ARMAZENAMENTO ATIVO
                  </Badge>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-success" />
                    {activeTask.produto_nome}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-muted p-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">
                        Origem
                      </p>
                      <p className="font-mono text-lg font-bold">
                        {activeTask.posicao_origem_codigo || "Recebimento"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-success/20 bg-success/10 p-3">
                      <p className="text-[10px] font-bold text-success uppercase">
                        Destino Sugerido
                      </p>
                      <p className="font-mono text-lg font-bold text-success">
                        {activeTask.posicao_destino_codigo}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
                    <div className="flex items-center gap-3">
                      <Box className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Quantidade</p>
                        <p className="text-2xl font-bold">{activeTask.quantidade}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 border-t pt-4">
                    <div className="space-y-2">
                      <label htmlFor="confirmar-local-scan" className="text-sm font-medium">
                        Confirmar Local (Scan)
                      </label>
                      <div className="flex gap-2">
                        <Input
                          id="confirmar-local-scan"
                          placeholder="Escaneie o código da posição"
                          value={scannedLocation}
                          onChange={(e) => setScannedLocation(e.target.value)}
                        />
                        <Button
                          type="button"
                          aria-label="Escanear código"
                          variant="outline"
                          size="icon"
                          onClick={() => setScanOpen(true)}
                        >
                          <Scan className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="quantidade-armazenada" className="text-sm font-medium">
                        Quantidade Armazenada
                      </label>
                      <Input
                        id="quantidade-armazenada"
                        type="number"
                        placeholder="Confirmar quantidade"
                        value={confirmQty}
                        onChange={(e) =>
                          setConfirmQty(e.target.value === "" ? "" : Number(e.target.value))
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Dialog open={scanOpen} onOpenChange={setScanOpen}>
                <DialogContent aria-describedby={undefined}>
                  <DialogHeader>
                    <DialogTitle>Escanear Local de Destino</DialogTitle>
                  </DialogHeader>
                  <Suspense fallback={null}>
                    <QRScanner
                      onScan={(data) => {
                        setScannedLocation(data.trim());
                        setScanOpen(false);
                      }}
                    />
                  </Suspense>
                </DialogContent>
              </Dialog>

              <ActionBar>
                <Button
                  type="submit"
                  className="h-12 w-full bg-success text-lg hover:bg-success/90"
                  disabled={!confirmQty || !scannedLocation || isFinishing}
                >
                  <CheckCircle2 className="mr-2 h-5 w-5" /> Finalizar Armazenamento
                </Button>
              </ActionBar>
            </form>
          </div>
        </PageTransition>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Lista de Putaway" showBack>
      <PageTransition>
        <div className="space-y-6 p-4">
          <div className="relative">
            <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
            <Input
              aria-label="Buscar por produto ou destino"
              placeholder="Buscar por produto ou destino..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {grupos.map((grupo) => (
                <section
                  key={grupo.chave}
                  aria-labelledby={`putaway-${grupo.chave}`}
                  className="space-y-4"
                >
                  <h2 id={`putaway-${grupo.chave}`} className="text-sm font-bold uppercase">
                    {t(`putaway.${grupo.chave}`)} ({grupo.tarefas.length})
                  </h2>
                  {grupo.chave === "semMaterial" && (
                    <p className="text-sm text-muted-foreground">{t("putaway.semMaterialAjuda")}</p>
                  )}
                  {grupo.tarefas.map((task) => (
                    <Card
                      key={task.id}
                      className={cn(
                        "overflow-hidden border-l-4",
                        semMaterial(task) ? "border-l-warning" : "border-l-success"
                      )}
                    >
                      <CardContent className="p-4">
                        <div className="mb-4 flex items-start justify-between">
                          <div className="space-y-1">
                            <h3 className="text-lg font-bold">{task.produto_nome}</h3>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[10px]">
                                QTD: {task.quantidade}
                              </Badge>
                              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <Clock className="h-3 w-3" />{" "}
                                {task.created_at &&
                                  t("putaway.criada", {
                                    data: new Date(task.created_at).toLocaleDateString("pt-BR"),
                                  })}
                              </span>
                            </div>
                          </div>
                          <div className="min-w-[80px] rounded-lg bg-success/10 p-2 text-center">
                            <p className="text-[8px] font-bold text-success uppercase">Destino</p>
                            <p className="font-mono text-sm font-bold text-success">
                              {task.posicao_destino_codigo}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-dashed pt-2">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {incompleta(task)
                              ? t("putaway.naOrigem", {
                                  origem: task.posicao_origem_codigo ?? "—",
                                  disponivel: task.disponivel,
                                  quantidade: task.quantidade,
                                })
                              : `Zona: ${task.zona || "A"}`}
                          </div>
                          <div className="flex gap-2">
                            {podeCancelar && (
                              <Button size="sm" variant="ghost" onClick={() => setACancelar(task)}>
                                {t("putaway.cancelar")}
                              </Button>
                            )}
                            {!semMaterial(task) && (
                              <Button
                                size="sm"
                                className="bg-success hover:bg-success/90"
                                onClick={() => handleStartTask(task)}
                              >
                                Iniciar <Play className="ml-2 h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </section>
              ))}

              {filteredTasks.length === 0 && (
                <div className="py-20 text-center opacity-50">
                  <ArrowDownToLine className="mx-auto mb-4 h-16 w-16" />
                  <p>Nenhuma tarefa de armazenamento pendente.</p>
                </div>
              )}
            </div>
          )}
        </div>
        {aCancelar && (
          <CampoUnicoDialog
            titulo={t("putaway.cancelar")}
            descricao={t("putaway.cancelarDescricao", {
              produto: aCancelar.produto_nome,
              quantidade: aCancelar.quantidade,
            })}
            rotulo={t("putaway.motivo")}
            acao={t("putaway.confirmar")}
            enviando={cancelando}
            onFechar={() => setACancelar(null)}
            onConfirmar={(motivo) =>
              cancelarTarefa(
                { taskId: aCancelar.id, motivo },
                {
                  onSuccess: () => {
                    setACancelar(null);
                    toast.success(t("putaway.cancelada"));
                  },
                }
              )
            }
          />
        )}
      </PageTransition>
    </AppLayout>
  );
}
