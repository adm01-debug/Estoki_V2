import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ClipboardList,
  ListPlus,
  RefreshCw,
  XCircle,
  Trash2,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useInventarioCiclico } from "@/hooks/useInventarioCiclico";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Contagem, Ciclo } from "@/hooks/useInventarioCiclico/types";
import { AceitarContagemDialog } from "@/components/inventario/AceitarContagemDialog";
import { ContagemCega } from "@/components/inventario/ContagemCega";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

const STATUS_CONTAGEM: Record<string, { label: string; variant: BadgeVariant }> = {
  pendente: { label: "Pendente", variant: "outline" },
  em_andamento: { label: "Em andamento", variant: "secondary" },
  concluido: { label: "Concluido", variant: "default" },
  divergencia: { label: "Divergencia", variant: "destructive" },
};

/** O que ir contar: endereço, produto e lote. */
function DescricaoContagem({ contagem }: { contagem: Contagem }) {
  const { t } = useTranslation();
  return (
    <p className="text-sm font-medium">
      {contagem.posicao_codigo && <span className="font-mono">{contagem.posicao_codigo} · </span>}
      {contagem.produto_id
        ? (contagem.produto_nome ?? contagem.produto_id)
        : t("inventarioCiclico.enderecoVazio")}
      {contagem.produto_sku && (
        <span className="text-muted-foreground"> · {contagem.produto_sku}</span>
      )}
      {contagem.numero_lote && (
        <span className="text-muted-foreground">
          {" "}
          · {t("inventarioCiclico.lote", { numero: contagem.numero_lote })}
        </span>
      )}
    </p>
  );
}

export default function InventarioCicloDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [cega, setCega] = useLocalStorage("inventario.contagemCega", false);
  const { t } = useTranslation();
  const { role } = useAuth();
  const podeAjustar = role === "admin" || role === "supervisor";
  const [aceitando, setAceitando] = useState<Contagem | null>(null);
  const {
    ciclos,
    iniciarCiclo,
    registrarContagem,
    getContagensCiclo,
    finalizarCiclo,
    aceitarContagem,
    cancelarCiclo,
    deleteCiclo,
    refetch,
  } = useInventarioCiclico();

  const [contagens, setContagens] = useState<Contagem[]>([]);
  const [loadingContagens, setLoadingContagens] = useState(true);
  const [finalizando, setFinalizando] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [quantidades, setQuantidades] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState<Record<string, boolean>>({});
  /** Divergências que voltaram para a lista de contar. Nada é gravado até salvar a contagem nova. */
  const [recontando, setRecontando] = useState<string[]>([]);

  const ciclo: Ciclo | undefined = ciclos.find((c) => c.id === id);

  const fetchContagens = useCallback(async () => {
    if (!id) return;
    try {
      const data = await getContagensCiclo(id);
      setContagens(data);
    } catch {
      toast({
        title: "Erro",
        description: "Nao foi possivel carregar as contagens",
        variant: "destructive",
      });
    } finally {
      setLoadingContagens(false);
    }
  }, [id, getContagensCiclo, toast]);

  useEffect(() => {
    fetchContagens();
  }, [fetchContagens]);

  const handleGerar = async () => {
    if (!id) return;
    setGerando(true);
    if (await iniciarCiclo(id)) {
      await Promise.all([fetchContagens(), refetch({ silencioso: true })]);
    }
    setGerando(false);
  };

  const handleRegistrar = async (contagem: Contagem) => {
    const qty = parseInt(quantidades[contagem.id] ?? "", 10);
    if (isNaN(qty) || qty < 0) {
      toast({
        title: "Quantidade invalida",
        description: "Informe um numero >= 0",
        variant: "destructive",
      });
      return;
    }
    setSalvando((prev) => ({ ...prev, [contagem.id]: true }));
    try {
      // registrarContagem trata o erro e devolve false sem lancar: sem este guard a tela
      // mostra "Contagem registrada" junto do toast de recusa e apaga a quantidade digitada.
      const registrou = await registrarContagem(
        contagem.ciclo_id,
        contagem.posicao_id,
        qty,
        undefined,
        contagem.produto_id
          ? { produtoId: contagem.produto_id, loteId: contagem.lote_id ?? null }
          : undefined
      );
      if (!registrou) return;
      toast({ title: "Contagem registrada", description: `${qty} un. salvo.` });
      await fetchContagens();
      setRecontando((prev) => prev.filter((idContagem) => idContagem !== contagem.id));
      setQuantidades((prev) => {
        const next = { ...prev };
        delete next[contagem.id];
        return next;
      });
    } catch (err) {
      toast({
        title: "Erro ao salvar",
        description: err instanceof Error ? err.message : "Erro desconhecido",
        variant: "destructive",
      });
    } finally {
      setSalvando((prev) => ({ ...prev, [contagem.id]: false }));
    }
  };

  const handleAceitar = async (contagem: Contagem, justificativa: string) => {
    const ok = await aceitarContagem(contagem.id, justificativa);
    if (!ok) return false;
    toast({
      title: t("inventarioCiclico.aceitar.sucesso"),
      description: t("inventarioCiclico.aceitar.sucessoDesc"),
    });
    await fetchContagens();
    return true;
  };

  const handleFinalizar = async () => {
    if (!id) return;
    setFinalizando(true);
    try {
      await finalizarCiclo(id);
      toast({ title: "Ciclo finalizado", description: "Inventario concluido com sucesso." });
      navigate("/inventory");
    } catch (err) {
      toast({
        title: "Erro ao finalizar",
        description: err instanceof Error ? err.message : "Erro desconhecido",
        variant: "destructive",
      });
    } finally {
      setFinalizando(false);
    }
  };

  const handleCancelar = async () => {
    if (!id) return;
    const ok = await cancelarCiclo(id);
    if (ok) {
      await refetch();
      navigate("/inventory");
    }
  };

  const handleExcluir = async () => {
    if (!id) return;
    setExcluindo(true);
    const ok = await deleteCiclo(id);
    setExcluindo(false);
    if (ok) {
      await refetch();
      navigate("/inventory");
    }
  };

  const contaDeNovo = (c: Contagem) =>
    c.status === "divergencia" && !c.ajuste_realizado && recontando.includes(c.id);
  const pendentes = contagens.filter(
    (c) => c.status === "pendente" || c.status === "em_andamento" || contaDeNovo(c)
  );
  const concluidas = contagens.filter(
    (c) => c.status === "concluido" || (c.status === "divergencia" && !contaDeNovo(c))
  );

  // V37: deleteCiclo existia no hook e nenhuma tela chamava. Só admin, e só ciclo sem
  // nenhuma contagem (nada de auditoria a perder); ciclo com contagem se encerra por
  // finalizar/cancelar, que preservam o histórico.
  const podeExcluirCiclo =
    role === "admin" &&
    !!ciclo &&
    contagens.length === 0 &&
    ["agendado", "em_andamento", "cancelado"].includes(ciclo.status);

  return (
    <AppLayout>
      <div className="container mx-auto max-w-3xl space-y-4 p-4">
        <div className="flex items-center gap-3">
          <Button
            aria-label="Voltar"
            variant="ghost"
            size="icon"
            onClick={() => navigate("/inventory")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{ciclo?.nome ?? "Ciclo de Inventario"}</h1>
            {ciclo && (
              <p className="text-sm text-muted-foreground">
                {ciclo.tipo} &middot; {ciclo.posicoes_contadas}/{ciclo.total_posicoes} posicoes
              </p>
            )}
          </div>
          <Button variant="outline" size="sm" className="ml-auto" onClick={fetchContagens}>
            <RefreshCw className="mr-1 h-4 w-4" />
            Atualizar
          </Button>
        </div>

        {loadingContagens ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : contagens.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
              <ClipboardList className="h-10 w-10" />
              <p>{t("inventarioCiclico.gerar.vazio")}</p>
              {ciclo && ["agendado", "em_andamento"].includes(ciclo.status) && (
                <Button size="sm" onClick={handleGerar} disabled={gerando}>
                  {gerando ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ListPlus className="mr-2 h-4 w-4" />
                  )}
                  {t("inventarioCiclico.gerar.botao")}
                </Button>
              )}
              {podeExcluirCiclo && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmandoExclusao(true)}
                  disabled={excluindo}
                >
                  {excluindo ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="mr-2 h-4 w-4" />
                  )}
                  {t("inventarioCiclico.excluir.botao")}
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {pendentes.length > 0 && (
              <Card>
                <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base">
                    Posicoes Pendentes ({pendentes.length})
                  </CardTitle>
                  <ContagemCega ligada={cega} onChange={setCega} />
                </CardHeader>
                <CardContent className="space-y-3">
                  {pendentes.map((cont) => {
                    const isSaving = salvando[cont.id];
                    const statusInfo = STATUS_CONTAGEM[cont.status];
                    return (
                      <div key={cont.id} className="flex items-end gap-2 rounded-lg border p-3">
                        <div className="flex-1 space-y-1">
                          <DescricaoContagem contagem={cont} />
                          {!cega && (
                            <p className="text-xs text-muted-foreground">
                              Sistema: {cont.quantidade_sistema} un.
                            </p>
                          )}
                          {statusInfo && (
                            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                          )}
                        </div>
                        <div className="flex items-end gap-2">
                          <div className="space-y-1">
                            <Label htmlFor={`contado-${cont.id}`} className="text-xs">
                              Contado
                            </Label>
                            <Input
                              id={`contado-${cont.id}`}
                              type="number"
                              min="0"
                              className="h-8 w-24"
                              placeholder="Qtd"
                              value={quantidades[cont.id] ?? ""}
                              onChange={(e) =>
                                setQuantidades((prev) => ({
                                  ...prev,
                                  [cont.id]: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleRegistrar(cont)}
                            disabled={isSaving}
                          >
                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}

            {concluidas.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Contagens Realizadas ({concluidas.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {concluidas.map((cont) => (
                    <div
                      key={cont.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div>
                        <DescricaoContagem contagem={cont} />
                        <p className="text-xs text-muted-foreground">
                          Sistema: {cont.quantidade_sistema} &middot; Contado:{" "}
                          {cont.quantidade_contada ?? ""}
                          {cont.status === "divergencia" && (
                            <span className="ml-2 text-destructive">
                              Delta {(cont.quantidade_contada ?? 0) - cont.quantidade_sistema}
                            </span>
                          )}
                        </p>
                      </div>
                      {cont.status === "divergencia" ? (
                        <div className="flex items-center gap-2">
                          {cont.ajuste_realizado ? (
                            <Badge variant="secondary">
                              {t("inventarioCiclico.aceitar.ajustado")}
                            </Badge>
                          ) : (
                            <>
                              <AlertTriangle className="h-4 w-4 text-destructive" />
                              {ciclo?.status === "em_andamento" && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setRecontando((prev) => [...prev, cont.id])}
                                >
                                  {t("inventarioCiclico.contarDeNovo")}
                                </Button>
                              )}
                              {podeAjustar && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setAceitando(cont)}
                                >
                                  {t("inventarioCiclico.aceitar.botao")}
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {pendentes.length === 0 && ciclo?.status !== "concluido" && (
              <Button className="w-full" onClick={handleFinalizar} disabled={finalizando}>
                {finalizando ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                )}
                Finalizar Ciclo
              </Button>
            )}

            {/* Transicao que existia na maquina de estados (state-machines.ts:55-56) e no enum
                status_ciclo_inventario, mas nao tinha nenhuma tela que a disparasse: um ciclo
                aberto por engano ficava preso em "agendado" para sempre. */}
            {(ciclo?.status === "agendado" || ciclo?.status === "em_andamento") && (
              <Button
                variant="outline"
                className="w-full text-destructive hover:text-destructive"
                onClick={handleCancelar}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Cancelar Ciclo
              </Button>
            )}
          </>
        )}
      </div>

      <AlertDialog open={confirmandoExclusao} onOpenChange={setConfirmandoExclusao}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("inventarioCiclico.excluir.titulo")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("inventarioCiclico.excluir.descricao")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(evento) => {
                evento.preventDefault();
                setConfirmandoExclusao(false);
                void handleExcluir();
              }}
            >
              {t("inventarioCiclico.excluir.confirmar")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AceitarContagemDialog
        contagem={aceitando}
        onClose={() => setAceitando(null)}
        onConfirm={handleAceitar}
      />
    </AppLayout>
  );
}
