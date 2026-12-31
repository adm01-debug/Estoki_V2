import { useState } from "react";
import { SEO } from "@/components/common/SEO";
import { LeaveGuard } from "@/components/common/LeaveGuard";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { ProdutoSearchSelect } from "@/components/common/ProdutoSearchSelect";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAdjustments, Adjustment } from "@/hooks/useAdjustments";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useFEFO } from "@/hooks/useFEFO";
import { diasParaVencer } from "@/lib/sugestaoLote";
import {
  Plus,
  Search,
  AlertCircle,
  CheckCircle2,
  XCircle,
  History,
  ArrowUpDown,
  Filter,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ImportarAjustes } from "@/components/ajustes/ImportarAjustes";
import { ErrorState } from "@/components/common/AsyncStates";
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

/** Aprovado antes de a aprovação exigir lote ou endereço: não havia onde aplicar. */
const aprovadoSemEfeito = (ajuste: Pick<Adjustment, "status" | "lote_id" | "posicao_id">) =>
  ajuste.status === "aprovado" && !ajuste.lote_id && !ajuste.posicao_id;

// Teto da lista de lotes/posicoes por produto. Era um .limit(500) silencioso:
// ao passar disso, o operador nao sabia que existiam posicoes fora da lista.
export const TETO_POSICOES_PRODUTO = 500;

export default function AjustesEstoquePage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user, role } = useAuth();
  const { adjustments, isLoading, isError, refetch, createAdjustment, updateStatus } =
    useAdjustments();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // V020/V041: o olho dos ajustes ja decididos nao abria nada.
  const [detalhe, setDetalhe] = useState<Adjustment | null>(null);
  // Aprovar/rejeitar mexe no saldo do lote: antes um clique na lixeira-irmã aplicava
  // (ou recusava) o ajuste sem nenhuma confirmação.
  const [confirmacao, setConfirmacao] = useState<{
    ajuste: Adjustment;
    status: "aprovado" | "rejeitado";
  } | null>(null);

  // New Adjustment Form State
  const [newAdj, setNewAdj] = useState<{
    produto_id: string;
    lote_id: string | null;
    posicao_id: string | null;
    quantidade_anterior: number;
    quantidade_nova: number;
    motivo: string;
    observacoes: string;
  }>({
    produto_id: "",
    lote_id: null,
    posicao_id: null,
    quantidade_anterior: 0,
    quantidade_nova: 0,
    motivo: "correcao",
    observacoes: "",
  });

  // Aprovar muda o saldo do endereço e o do lote (trigger aplicar_ajuste_estoque), e recusa o
  // pedido que não diz nem um nem outro.
  // A lista ja vem na ordem de consumo (FEFO com validade, FIFO sem) e o primeiro e o sugerido.
  const { lotesOrdenados: lotesDoProduto, sugerido: loteDoFEFO } = useFEFO(newAdj.produto_id);

  // Um endereço pode ter dois lotes do mesmo produto: cada linha é uma opção, com o seu lote.
  const { data: posicoesDoProduto = [] } = useQuery({
    queryKey: ["posicoes-select", newAdj.produto_id],
    enabled: Boolean(newAdj.produto_id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("estoque_posicao")
        .select(
          "posicao_id, lote_id, quantidade, posicoes:posicoes_estoque(codigo), lote:lotes(numero_lote)"
        )
        .eq("produto_id", newAdj.produto_id)
        .order("quantidade", { ascending: false })
        .limit(TETO_POSICOES_PRODUTO);
      if (error) throw error;
      return data as unknown as {
        posicao_id: string;
        lote_id: string | null;
        quantidade: number;
        posicoes: { codigo: string } | null;
        lote: { numero_lote: string } | null;
      }[];
    },
  });

  const handleCreate = async () => {
    // F020: antes o envio invalido saia sem aviso nenhum e o operador achava que tinha
    // enviado. Agora cada bloqueio diz o que falta.
    if (!newAdj.produto_id) {
      toast({
        title: "Escolha o produto",
        description: "O ajuste precisa apontar para um produto.",
        variant: "destructive",
      });
      return;
    }
    if (!newAdj.lote_id && !newAdj.posicao_id) {
      toast({
        title: "Escolha o destino do ajuste",
        description: "Selecione um lote ou uma posição; sem isso o saldo não muda.",
        variant: "destructive",
      });
      return;
    }
    if (newAdj.quantidade_anterior < 0 || newAdj.quantidade_nova < 0) {
      toast({
        title: "Quantidade negativa",
        description: "A quantidade não pode ser menor que zero.",
        variant: "destructive",
      });
      return;
    }
    if (newAdj.quantidade_anterior === newAdj.quantidade_nova) {
      toast({
        title: "Nenhuma diferença",
        description: "A nova quantidade é igual à atual; não há ajuste a enviar.",
        variant: "destructive",
      });
      return;
    }
    // F020: erro do banco/hook (ex.: produto sem selecao valida) virava rejeicao sem
    // tratamento e o operador nao sabia que o ajuste nao foi enviado.
    try {
      await createAdjustment.mutateAsync({
        produto_id: newAdj.produto_id,
        lote_id: newAdj.lote_id,
        posicao_id: newAdj.posicao_id,
        quantidade_anterior: newAdj.quantidade_anterior,
        quantidade_nova: newAdj.quantidade_nova,
        motivo: newAdj.motivo,
        observacoes: newAdj.observacoes,
      });
    } catch (erro) {
      toast({
        title: "Não foi possível enviar o ajuste",
        description: erro instanceof Error ? erro.message : "Tente novamente.",
        variant: "destructive",
      });
      return;
    }
    setIsDialogOpen(false);
    setNewAdj({
      produto_id: "",
      lote_id: null,
      posicao_id: null,
      quantidade_anterior: 0,
      quantidade_nova: 0,
      motivo: "correcao",
      observacoes: "",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "aprovado":
        return (
          <Badge className="gap-1 bg-success">
            <CheckCircle2 className="h-3 w-3" /> Aprovado
          </Badge>
        );
      case "rejeitado":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" /> Rejeitado
          </Badge>
        );
      default:
        return (
          <Badge
            variant="outline"
            className="gap-1 border-amber-500/20 bg-amber-500/10 text-amber-600"
          >
            <History className="h-3 w-3" /> Pendente
          </Badge>
        );
    }
  };

  const filteredAdjustments = adjustments.filter(
    (a) =>
      a.produto?.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.motivo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAdmin = role === "admin" || role === "supervisor";

  return (
    <>
      <SEO
        title="Ajustes de Estoque"
        path="/ajustes"
        description="Ajustes de estoque com aprovação, motivo e trilha de auditoria."
      />
      <AppLayout title="Ajustes de Estoque" showBack>
        {/* U-123: ajuste meio preenchido no dialogo nao se perde por F5 ou fechar a aba. */}
        <LeaveGuard
          hasChanges={
            isDialogOpen &&
            (newAdj.produto_id !== "" ||
              newAdj.quantidade_nova !== 0 ||
              newAdj.observacoes.trim() !== "")
          }
        />
        <PageTransition>
          <div className="space-y-6 p-4">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
              <div className="relative w-full md:w-96">
                <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  aria-label="Buscar por produto ou motivo"
                  placeholder="Buscar por produto ou motivo..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row">
                <ImportarAjustes onImportado={() => void refetch()} />
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full gap-2 md:w-auto">
                      <Plus className="h-4 w-4" /> Novo Ajuste
                    </Button>
                  </DialogTrigger>
                  <DialogContent aria-describedby={undefined} className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Solicitar Ajuste de Quantidade</DialogTitle>
                    </DialogHeader>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (createAdjustment.isPending) return;
                        // F020: sem `await`, a falta de campo nunca desabilitava o botao e a
                        // validacao do hook terminava fora do render, sem nenhum aviso.
                        void handleCreate();
                      }}
                    >
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="produto">Produto *</Label>
                          <ProdutoSearchSelect
                            id="produto"
                            value={newAdj.produto_id}
                            onChange={(v) =>
                              setNewAdj({
                                ...newAdj,
                                produto_id: v,
                                lote_id: null,
                                posicao_id: null,
                                quantidade_anterior: 0,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lote">Lote ou posição *</Label>
                          <Select
                            value={
                              newAdj.posicao_id
                                ? `pos:${newAdj.posicao_id}:${newAdj.lote_id ?? ""}`
                                : newAdj.lote_id
                                  ? `lote:${newAdj.lote_id}`
                                  : ""
                            }
                            disabled={
                              !newAdj.produto_id ||
                              (lotesDoProduto.length === 0 && posicoesDoProduto.length === 0)
                            }
                            onValueChange={(v) => {
                              const [tipo, id, loteDaPosicao] = v.split(":");
                              if (tipo === "lote") {
                                const lote = lotesDoProduto.find((l) => l.id === id);
                                setNewAdj({
                                  ...newAdj,
                                  lote_id: id,
                                  posicao_id: null,
                                  quantidade_anterior: lote?.quantidade_atual ?? 0,
                                });
                              } else {
                                const pos = posicoesDoProduto.find(
                                  (p) => p.posicao_id === id && (p.lote_id ?? "") === loteDaPosicao
                                );
                                setNewAdj({
                                  ...newAdj,
                                  lote_id: loteDaPosicao || null,
                                  posicao_id: id,
                                  quantidade_anterior: pos?.quantidade ?? 0,
                                });
                              }
                            }}
                          >
                            <SelectTrigger id="lote">
                              <SelectValue
                                placeholder={
                                  !newAdj.produto_id
                                    ? "Escolha o produto primeiro"
                                    : lotesDoProduto.length === 0 && posicoesDoProduto.length === 0
                                      ? "Produto sem saldo em lote ou posição"
                                      : "Selecione o lote ou a posição..."
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {lotesDoProduto.map((l) => {
                                const dias = diasParaVencer(l.data_validade);
                                const ehSugerido = loteDoFEFO?.id === l.id;
                                return (
                                  <SelectItem key={l.id} value={`lote:${l.id}`}>
                                    Lote {l.numero_lote}
                                    <span className="text-muted-foreground">
                                      {" "}
                                      · saldo {l.quantidade_atual}
                                      {dias !== null ? ` · vence em ${dias}d` : ""}
                                    </span>
                                    {ehSugerido && (
                                      <span className="ml-2 text-xs font-medium text-primary">
                                        sugerido (FEFO)
                                      </span>
                                    )}
                                  </SelectItem>
                                );
                              })}
                              {posicoesDoProduto.map((p) => (
                                <SelectItem
                                  key={`${p.posicao_id}:${p.lote_id ?? ""}`}
                                  value={`pos:${p.posicao_id}:${p.lote_id ?? ""}`}
                                >
                                  Posição {p.posicoes?.codigo ?? p.posicao_id.slice(0, 8)}
                                  {p.lote && ` · Lote ${p.lote.numero_lote}`}
                                  <span className="text-muted-foreground">
                                    {" "}
                                    · saldo {p.quantidade}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-muted-foreground">
                            O ajuste aprovado altera o saldo do lote ou da posição escolhida.
                          </p>
                          {(posicoesDoProduto?.length ?? 0) >= TETO_POSICOES_PRODUTO && (
                            <p className="text-xs text-amber-600" data-testid="aviso-teto-posicoes">
                              Mostrando as {TETO_POSICOES_PRODUTO} posições de maior saldo — este
                              produto tem mais lotes/posições do que a lista exibe.
                            </p>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="qtd-atual">Qtd. Atual</Label>
                            <Input
                              id="qtd-atual"
                              type="number"
                              min={0}
                              step={1}
                              inputMode="numeric"
                              value={newAdj.quantidade_anterior}
                              onChange={(e) =>
                                setNewAdj({
                                  ...newAdj,
                                  // campo vazio vira 0; parseInt("") gerava NaN
                                  quantidade_anterior: Math.max(
                                    0,
                                    parseInt(e.target.value, 10) || 0
                                  ),
                                })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="nova-qtd">Nova Qtd.</Label>
                            <Input
                              id="nova-qtd"
                              type="number"
                              min={0}
                              step={1}
                              inputMode="numeric"
                              value={newAdj.quantidade_nova}
                              onChange={(e) =>
                                setNewAdj({
                                  ...newAdj,
                                  quantidade_nova: Math.max(0, parseInt(e.target.value, 10) || 0),
                                })
                              }
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="motivo">Motivo</Label>
                          <Select
                            value={newAdj.motivo}
                            onValueChange={(v) => setNewAdj({ ...newAdj, motivo: v })}
                          >
                            <SelectTrigger id="motivo">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="correcao">Correção de Contagem</SelectItem>
                              <SelectItem value="quebra">Quebra/Avaria</SelectItem>
                              <SelectItem value="perda">Perda/Extravio</SelectItem>
                              <SelectItem value="inventario">Ajuste de Inventário</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="observacoes">Observações</Label>
                          <Textarea
                            id="observacoes"
                            value={newAdj.observacoes}
                            onChange={(e) => setNewAdj({ ...newAdj, observacoes: e.target.value })}
                            placeholder="Explique o motivo do ajuste..."
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="submit"
                          disabled={
                            createAdjustment.isPending ||
                            !newAdj.produto_id ||
                            (!newAdj.lote_id && !newAdj.posicao_id) ||
                            newAdj.quantidade_nova === newAdj.quantidade_anterior
                          }
                        >
                          Enviar para Aprovação
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <Card>
              <CardHeader className="pb-0">
                <CardTitle>Histórico de Ajustes</CardTitle>
                <CardDescription>
                  Acompanhe e aprove solicitações de alteração de estoque
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {isError ? (
                  <ErrorState
                    message="Não foi possível carregar os ajustes de estoque."
                    onRetry={() => refetch()}
                  />
                ) : isLoading ? (
                  <div className="space-y-4 p-8">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Produto</TableHead>
                        <TableHead>Diferença</TableHead>
                        <TableHead>Motivo</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                          Ações
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAdjustments.map((adj) => (
                        <TableRow key={adj.id}>
                          <TableCell className="text-xs">
                            {format(new Date(adj.created_at), "dd/MM HH:mm", { locale: ptBR })}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {adj.produto?.nome || "Produto desconhecido"}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {adj.lote?.numero_lote
                                  ? `Lote: ${adj.lote.numero_lote}`
                                  : adj.produto_id.slice(0, 8)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span
                              className={adj.diferenca > 0 ? "text-success" : "text-destructive"}
                            >
                              {adj.diferenca > 0 ? `+${adj.diferenca}` : adj.diferenca}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs capitalize">{adj.motivo}</TableCell>
                          <TableCell>
                            {getStatusBadge(adj.status)}
                            {aprovadoSemEfeito(adj) && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                {t("stock.saldoNaoAlterado")}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                            {adj.status === "pendente" && isAdmin ? (
                              <div className="flex justify-end gap-1">
                                <Button
                                  aria-label="Aprovar ajuste"
                                  variant="ghost"
                                  size="icon"
                                  disabled={updateStatus.isPending}
                                  className="text-success hover:bg-success/10 hover:text-success"
                                  onClick={() =>
                                    setConfirmacao({ ajuste: adj, status: "aprovado" })
                                  }
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  aria-label="Rejeitar ajuste"
                                  variant="ghost"
                                  size="icon"
                                  disabled={updateStatus.isPending}
                                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                  onClick={() =>
                                    setConfirmacao({ ajuste: adj, status: "rejeitado" })
                                  }
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <Button
                                aria-label={t("stock.verDetalhes")}
                                variant="ghost"
                                size="icon"
                                onClick={() => setDetalhe(adj)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredAdjustments.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                            {/* F115: so admin e supervisor leem a fila inteira. Sem esta
                                frase, o operador via "nenhum ajuste" depois de enviar o
                                proprio pedido e podia reenviar. */}
                            {isAdmin
                              ? "Nenhum ajuste encontrado."
                              : "Você não tem permissão para ver a fila de ajustes. Seu pedido foi enviado para o supervisor."}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </PageTransition>
      </AppLayout>

      <AlertDialog
        open={!!confirmacao}
        onOpenChange={(v) => {
          if (!v) setConfirmacao(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmacao?.status === "aprovado"
                ? "Aprovar este ajuste?"
                : "Rejeitar este ajuste?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmacao?.status === "aprovado"
                ? "A aprovação aplica a diferença no saldo do lote ou da posição."
                : "A rejeição encerra o pedido sem mexer no saldo."}
              {confirmacao
                ? ` Produto ${confirmacao.ajuste.produto?.nome ?? confirmacao.ajuste.produto_id.slice(0, 8)}, diferença de ${confirmacao.ajuste.diferenca > 0 ? "+" : ""}${confirmacao.ajuste.diferenca}.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={updateStatus.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={updateStatus.isPending}
              onClick={() => {
                if (!confirmacao) return;
                updateStatus.mutate({ id: confirmacao.ajuste.id, status: confirmacao.status });
                setConfirmacao(null);
              }}
            >
              {confirmacao?.status === "aprovado" ? "Aprovar" : "Rejeitar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!detalhe} onOpenChange={(v) => !v && setDetalhe(null)}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>{t("stock.detalheTitulo")}</DialogTitle>
          </DialogHeader>
          {detalhe && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.produto")}</dt>
                <dd className="font-medium">
                  {detalhe.produto?.nome ?? "—"}
                  {detalhe.produto?.sku ? ` (${detalhe.produto.sku})` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.lote")}</dt>
                <dd className="font-medium">{detalhe.lote?.numero_lote ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.qtdAnterior")}</dt>
                <dd className="font-medium">{detalhe.quantidade_anterior}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.qtdNova")}</dt>
                <dd className="font-medium">
                  {detalhe.quantidade_nova} ({detalhe.diferenca > 0 ? "+" : ""}
                  {detalhe.diferenca})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.motivo")}</dt>
                <dd className="font-medium">{detalhe.motivo}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.status")}</dt>
                <dd className="font-medium">
                  {detalhe.status}
                  {aprovadoSemEfeito(detalhe) && ` · ${t("stock.saldoNaoAlterado")}`}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.criadoEm")}</dt>
                <dd className="font-medium">
                  {format(new Date(detalhe.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("stock.decididoEm")}</dt>
                <dd className="font-medium">
                  {detalhe.data_aprovacao
                    ? format(new Date(detalhe.data_aprovacao), "dd/MM/yyyy HH:mm", {
                        locale: ptBR,
                      })
                    : "—"}
                </dd>
              </div>
              {detalhe.observacoes && (
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">{t("stock.observacoes")}</dt>
                  <dd className="whitespace-pre-wrap">{detalhe.observacoes}</dd>
                </div>
              )}
            </dl>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetalhe(null)}>
              {t("stock.fechar")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
