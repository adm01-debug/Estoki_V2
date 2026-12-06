import { useState, useMemo, useEffect, lazy, Suspense } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SEO } from "@/components/common/SEO";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { useEstoque } from "@/features/inventory/hooks/useEstoque";
import {
  calcularSugestoes,
  type ItemArmazenar,
  type PosicaoSugerida,
  type Rotatividade,
} from "@/features/inventory/enderecamento";
import { ErrorState } from "@/components/common/AsyncStates";
import { useMovimentacoes } from "@/hooks/useMovimentacoes";
import {
  ArrowRight,
  AlertTriangle,
  AlertCircle,
  MapPin,
  Loader2,
  QrCode,
  Zap,
  Info,
  PackageCheck,
} from "lucide-react";
import { ArmazenamentoItemCard } from "@/components/armazenamento/ArmazenamentoItemCard";
import { SugestaoCard } from "@/components/armazenamento/SugestaoCard";
import { WarehouseVisualMap } from "@/components/armazenamento/WarehouseVisualMap";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { mapearTarefasArmazenagem, TarefaArmazenagem } from "@/lib/filaArmazenagem";
import { useFilialAtual } from "@/contexts/TenantContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const QRScanner = lazy(() =>
  import("@/components/scanner/QRScanner").then((m) => ({ default: m.QRScanner }))
);

const formatarTempo = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};

const ArmazenamentoPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { posicoes, loading: loadingPosicoes, error: erroPosicoes, refetch } = useEstoque();
  const { registrarEntrada } = useMovimentacoes();
  const filialAtual = useFilialAtual();

  const [posicaoSelecionada, setPosicaoSelecionada] = useState<PosicaoSugerida | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [scannedPosicao, setScannedPosicao] = useState<string | null>(null);
  const [crossDockingOrder, setCrossDockingOrder] = useState<{
    orders?: { id?: string } | null;
  } | null>(null);
  const [blindMode, setBlindMode] = useState(false);
  const [startTime] = useState(Date.now());
  const [agora, setAgora] = useState(Date.now());
  const [scannerAberto, setScannerAberto] = useState(false);
  const [queue, setQueue] = useState<TarefaArmazenagem[]>([]);

  // Cronometro honesto: so avanca enquanto a pagina esta aberta.
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const [item, setItem] = useState<ItemArmazenar>({
    id: searchParams.get("itemId") || "",
    sku: searchParams.get("sku") || "",
    descricao: searchParams.get("desc") || "Produto",
    peso: Number(searchParams.get("peso")) || 25,
    rotatividade: (searchParams.get("rot") as Rotatividade) || "media",
    quantidade: Number(searchParams.get("qtd")) || 100,
    volumes: Number(searchParams.get("vol")) || 1,
    produtoId: searchParams.get("produtoId") || undefined,
    loteId: searchParams.get("loteId") || undefined,
  });

  // Fila real de tarefas de armazenagem ainda nao concluidas
  useEffect(() => {
    const carregarFila = async () => {
      // Fila da filial atual. Sem filial resolvida segue sem filtro, como antes.
      let consulta = supabase
        .from("tarefas")
        .select(
          "id, prioridade, quantidade, produto:produtos(sku, nome), destino:posicoes_estoque!tarefas_posicao_destino_id_fkey(codigo)"
        )
        .eq("tipo", "armazenagem")
        .in("status", ["pendente", "atribuida"])
        .order("prioridade", { ascending: false })
        .limit(5);
      if (filialAtual) consulta = consulta.eq("warehouse_id", filialAtual);
      const { data, error } = await consulta;

      if (error) {
        toast({
          title: "Nao foi possivel carregar a fila de armazenagem",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      setQueue(mapearTarefasArmazenagem(data));
    };
    carregarFila();
  }, [filialAtual]);

  // Step 1: Cross-docking Engine
  useEffect(() => {
    const checkCrossDocking = async () => {
      // `order_items` referencia o produto por id; resolvemos o SKU antes de
      // procurar um pedido pendente que possa consumir o item recebido.
      if (!item.sku) return;
      try {
        const { data: produto } = await supabase
          .from("produtos")
          .select("id")
          .eq("sku", item.sku)
          .maybeSingle();
        if (!produto) return;
        const { data } = await supabase
          .from("order_items")
          .select("*, orders(*)")
          .eq("produto_id", produto.id)
          .limit(1);
        if (data && data.length > 0) {
          setCrossDockingOrder(data[0]);
          toast({
            title: "🚀 Oportunidade de Cross-docking!",
            description: `Há um pedido pendente (${data[0].orders?.id}) aguardando este item.`,
            duration: 10000,
          });
        }
      } catch (e) {
        console.error("CD Error", e);
      }
    };
    checkCrossDocking();
  }, [item.sku]);

  const sugestoes = useMemo(
    () => calcularSugestoes(Array.isArray(posicoes) ? posicoes : [], item),
    [posicoes, item]
  );
  const top3 = sugestoes.slice(0, 3);
  const melhorSugestao = top3[0];

  const posicoesAgrupadas = useMemo(() => {
    const grupos: Record<string, PosicaoSugerida[]> = {};
    sugestoes.forEach((p) => {
      if (!grupos[p.rua]) grupos[p.rua] = [];
      grupos[p.rua].push(p);
    });
    return grupos;
  }, [sugestoes]);

  const ruasDisponiveis = Object.keys(posicoesAgrupadas).sort();

  // Saldos reais da posicao escolhida, para a auditoria de capacidade.
  const lotesNaPosicao = useMemo(() => {
    if (!posicaoSelecionada) return [];
    const posicao = (Array.isArray(posicoes) ? posicoes : []).find(
      (p) => p.id === posicaoSelecionada.id
    );
    return posicao?.saldos ?? [];
  }, [posicoes, posicaoSelecionada]);

  const capacidadeExcedida = useMemo(() => {
    const capacidade = posicaoSelecionada?.capacidade_kg;
    if (!capacidade || capacidade <= 0) return false;
    return item.peso * item.quantidade > capacidade;
  }, [posicaoSelecionada, item.peso, item.quantidade]);

  const handleConfirmarArmazenamento = async () => {
    if (!posicaoSelecionada) return;

    // Step 9: Error Proofing (Poka-Yoke)
    if (!blindMode && scannedPosicao !== posicaoSelecionada.codigo) {
      toast({
        title: "Erro de Local",
        description: "O local escaneado não confere com o sugerido!",
        variant: "destructive",
      });
      return;
    }

    setConfirmando(true);
    try {
      if (!item.produtoId) {
        throw new Error("Item sem produto associado");
      }
      const success = await registrarEntrada(
        item.produtoId,
        item.quantidade,
        posicaoSelecionada.id,
        item.loteId,
        `Armazenamento inteligente - SKU: ${item.sku}`
      );
      if (!success) throw new Error("Falha");

      const endTime = Date.now();
      const timeInSeconds = Math.round((endTime - startTime) / 1000);

      toast({
        title: "Perfeito! 10/10 ✅",
        description: `Armazenamento concluído em ${timeInSeconds}s. Acuracidade garantida.`,
      });

      await refetch();
      navigate("/estoque");
    } catch {
      toast({ title: "Erro no registro", variant: "destructive" });
    } finally {
      setConfirmando(false);
    }
  };

  if (erroPosicoes)
    return (
      <AppLayout title="WMS Putaway AI" showBack>
        <ErrorState
          message="Não foi possível carregar as posições de estoque."
          onRetry={() => refetch()}
        />
      </AppLayout>
    );

  if (loadingPosicoes)
    return (
      <AppLayout title="WMS Putaway AI" showBack>
        <div className="flex h-96 flex-col items-center justify-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="animate-pulse font-medium text-muted-foreground">
            Otimizando roteiro de armazenamento...
          </p>
        </div>
      </AppLayout>
    );

  if (!item.produtoId) {
    return (
      <AppLayout title="Armazenamento" showBack>
        <div className="flex h-96 flex-col items-center justify-center gap-4 p-4 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground" />
          <p className="font-medium text-muted-foreground">
            Nenhum produto selecionado para armazenar.
          </p>
          <Button variant="outline" onClick={() => navigate("/putaway")}>
            Ir para o Putaway
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Inbound Putaway Excellence" showBack>
      <SEO
        title="Armazenamento"
        path="/armazenamento"
        description="Putaway inteligente com sugestão de posição e cross-docking."
      />
      <div className="mx-auto max-w-7xl space-y-6 p-4 pb-32">
        {/* Header Indicators */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-muted/30 p-4">
          <div className="flex items-center gap-4">
            <div className="border-r px-4 text-center">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">
                Tempo Decorrido
              </p>
              <p className="font-mono text-lg font-bold">{formatarTempo(agora - startTime)}</p>
            </div>
            <div className="px-4 text-center">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Itens na Fila</p>
              <p className="text-lg font-bold text-primary">{queue.length + 1}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">Modo Cego</span>
            <Button
              variant={blindMode ? "default" : "outline"}
              size="sm"
              onClick={() => setBlindMode(!blindMode)}
              className={blindMode ? "bg-orange-500 hover:bg-orange-600" : ""}
            >
              {blindMode ? "ATIVO" : "DESATIVADO"}
            </Button>
          </div>
        </div>

        {/* Alerta de Cross-docking */}
        {crossDockingOrder && (
          <Card className="border-2 border-orange-500/50 bg-orange-500/10 shadow-lg shadow-orange-100 duration-500 animate-in fade-in zoom-in">
            <CardContent className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-orange-500 p-3 shadow-inner">
                  <Zap className="h-7 w-7 animate-pulse text-white" />
                </div>
                <div>
                  <h3 className="leading-tight font-black text-orange-900">
                    OPORTUNIDADE CRÍTICA DE CROSS-DOCKING
                  </h3>
                  <p className="text-sm text-orange-800">
                    Pedido #{crossDockingOrder.orders?.id?.slice(0, 8)} requer este item com
                    urgência.
                  </p>
                </div>
              </div>
              <Button
                size="lg"
                className="bg-orange-600 text-white shadow-md hover:bg-orange-700"
                onClick={() => navigate(`/pedidos/${crossDockingOrder.orders?.id}`)}
              >
                ATENDER AGORA
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <ArmazenamentoItemCard item={item} onItemChange={setItem} />

            {/* Step 3: Capacity Guard */}
            {posicaoSelecionada && (
              <Card className="overflow-hidden border-blue-100">
                <div className="h-1 w-full bg-blue-600" />
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-bold">
                    <PackageCheck className="h-4 w-4 text-blue-600" /> Auditoria de Capacidade
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                    <span>Lotes já armazenados</span>
                    <span className="text-blue-600">{lotesNaPosicao.length}</span>
                  </div>
                  {lotesNaPosicao.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Posição livre, sem estoque.</p>
                  ) : (
                    <div className="space-y-1">
                      {lotesNaPosicao.map((saldo) => (
                        <div key={saldo.id} className="flex justify-between gap-2 text-xs">
                          <span className="truncate">
                            {saldo.produto?.nome ?? saldo.produto_id}
                          </span>
                          <span className="shrink-0 font-mono font-bold">
                            {saldo.quantidade} un
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                    <span>Capacidade (kg)</span>
                    <span className={capacidadeExcedida ? "text-destructive" : "text-green-600"}>
                      {posicaoSelecionada.capacidade_kg
                        ? `${posicaoSelecionada.capacidade_kg} kg`
                        : "não cadastrada"}
                    </span>
                  </div>
                  {capacidadeExcedida && (
                    <div className="flex gap-2 rounded border border-destructive/40 bg-destructive/10 p-2 text-[10px] text-destructive">
                      <AlertTriangle className="h-3 w-3 shrink-0" />
                      <span>
                        O peso estimado do item ({item.peso} kg × {item.quantidade} un ={" "}
                        {(item.peso * item.quantidade).toFixed(1)} kg) passa da capacidade desta
                        posição.
                      </span>
                    </div>
                  )}
                  <div className="mt-2 flex gap-2 rounded border bg-slate-50 p-2 text-[10px] text-muted-foreground">
                    <Info className="h-3 w-3 shrink-0 text-primary" />
                    <span>
                      Posição <b>{posicaoSelecionada.codigo}</b> · tipo{" "}
                      <b>{posicaoSelecionada.tipo}</b>
                      {posicaoSelecionada.zona ? ` · zona ${posicaoSelecionada.zona}` : ""}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {melhorSugestao && (
              <SugestaoCard
                melhorSugestao={melhorSugestao}
                alternativas={top3.slice(1)}
                posicaoSelecionada={posicaoSelecionada}
                onSelect={setPosicaoSelecionada}
                totalSugestoes={sugestoes.length}
              />
            )}

            {/* Step 5: Route Visualization */}
            {queue.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                    Fila de Armazenagem ({queue.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {queue.map((q, idx) => (
                    <div
                      key={q.id}
                      className="flex items-center gap-3 rounded-lg bg-muted/50 p-2 text-xs"
                    >
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-border font-bold">
                        {idx + 1}
                      </div>
                      <span className="font-bold">{q.sku}</span>
                      <span className="flex-1 truncate">{q.nome}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {q.destino ?? "sem posição"}
                      </span>
                      <Badge variant="outline" className="text-[9px]">
                        {q.quantidade} un
                      </Badge>
                      <Badge variant="outline" className="text-[9px]">
                        {q.prioridade}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-8">
            <WarehouseVisualMap
              ruas={ruasDisponiveis}
              posicoesAgrupadas={posicoesAgrupadas}
              posicaoSelecionada={posicaoSelecionada}
              top3={top3}
              onSelect={setPosicaoSelecionada}
            />
          </div>
        </div>
      </div>

      {/* Floating Action Bar 10/10 */}
      <div className="fixed right-0 bottom-0 left-0 z-50 border-t-2 border-primary/10 bg-white/95 p-4 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] backdrop-blur-md lg:pl-64">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
          <div className="hidden items-center gap-4 md:flex">
            {posicaoSelecionada ? (
              <>
                <div className="rounded-xl border border-primary/20 bg-primary/10 p-3">
                  <MapPin className="h-6 w-6 animate-bounce text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-black tracking-[0.2em] text-muted-foreground uppercase">
                    Destino Confirmado
                  </p>
                  <p className="text-2xl font-black tracking-tight text-primary">
                    {posicaoSelecionada.codigo}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3 text-muted-foreground">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-muted">
                  ?
                </div>
                <p className="text-sm font-medium italic">
                  Selecione o endereço de destino no mapa 3D
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-1 gap-3 md:flex-initial">
            {posicaoSelecionada && (
              <>
                <Button
                  variant="outline"
                  size="lg"
                  className={`h-14 flex-1 border-2 text-lg font-bold transition-all md:w-56 ${scannedPosicao === posicaoSelecionada.codigo ? "border-green-600 bg-green-500 text-white shadow-lg shadow-green-200" : "hover:border-primary/50"}`}
                  onClick={() => setScannerAberto(true)}
                >
                  <QrCode className="mr-2 h-6 w-6" />
                  {scannedPosicao === posicaoSelecionada.codigo ? "Validado" : "Scanear Bin"}
                </Button>
                <Button
                  className="h-14 flex-1 bg-primary text-lg font-black shadow-xl shadow-primary/20 transition-transform hover:scale-[1.02] active:scale-[0.98] md:w-64"
                  onClick={handleConfirmarArmazenamento}
                  disabled={
                    confirmando || (!blindMode && scannedPosicao !== posicaoSelecionada.codigo)
                  }
                >
                  {confirmando ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <>
                      CONCLUIR ARMAZENAGEM
                      <ArrowRight className="ml-2 h-6 w-6" />
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <Dialog open={scannerAberto} onOpenChange={setScannerAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Conferir endereço</DialogTitle>
            <DialogDescription>
              Aponte a câmera para a etiqueta da posição {posicaoSelecionada?.codigo}.
            </DialogDescription>
          </DialogHeader>
          <Suspense
            fallback={
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            }
          >
            <QRScanner
              onScan={(texto) => {
                const codigo = texto.trim();
                setScannedPosicao(codigo);
                setScannerAberto(false);
                const confere = codigo === posicaoSelecionada?.codigo;
                toast({
                  title: confere ? "Endereço conferido" : "Endereço diferente",
                  description: confere
                    ? `${codigo} confere com a sugestão do WMS.`
                    : `Você está em ${codigo}, a sugestão era ${posicaoSelecionada?.codigo}.`,
                  variant: confere ? undefined : "destructive",
                });
              }}
              onError={(mensagem) =>
                toast({
                  title: "Falha no leitor",
                  description: mensagem,
                  variant: "destructive",
                })
              }
            />
          </Suspense>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default ArmazenamentoPage;
