import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { SEO } from "@/components/common/SEO";
import { ErrorState } from "@/components/common/AsyncStates";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import QRCode from "qrcode";
import {
  Search,
  Printer,
  Download,
  Eye,
  Loader2,
  Tag,
  Package,
  QrCode,
  ChevronRight,
  RefreshCw,
  Truck,
} from "lucide-react";
import {
  EtiquetaPreviewLote,
  EtiquetaPreviewEntrega,
} from "@/components/etiquetas/EtiquetaPreview";
import {
  type LoteItem,
  type EntregaItem,
  type FonteData,
  type TamanhoEtiqueta,
  tamanhos,
} from "@/components/etiquetas/types";
import { gerarCodigoUnico } from "@/components/etiquetas/etiquetaUtils";
import { generateLotePDF, generateEntregaPDF } from "@/components/etiquetas/pdfGenerators";
import { criarVolumesDoLote, type Volume } from "@/features/wms/services/volumesService";

async function fetchLotesList(): Promise<LoteItem[]> {
  const { data, error } = await supabase
    .from("lotes")
    .select(
      "id, numero_lote, produto_id, quantidade_atual, fornecedor, data_recebimento, nf_entrada, produtos(nome, sku)"
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data || []).map((l: Record<string, unknown>) => ({
    id: l.id as string,
    numero_lote: l.numero_lote as string,
    produto_id: l.produto_id as string,
    quantidade_atual: l.quantidade_atual as number,
    fornecedor: l.fornecedor as string | null,
    data_recebimento: l.data_recebimento as string,
    nf_entrada: l.nf_entrada as string | null,
    produto_nome: (l.produtos as Record<string, unknown> | null)?.nome as string | undefined,
    produto_sku: (l.produtos as Record<string, unknown> | null)?.sku as string | undefined,
  }));
}

async function fetchEntregasList(): Promise<EntregaItem[]> {
  const { data, error } = await supabase
    .from("romaneio_itens")
    .select(
      "id, cliente, endereco_entrega, pedido_referencia, nf_saida, quantidade, peso_kg, ordem_entrega, romaneio_id, romaneios(codigo), produtos(nome)"
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data || []).map((e: Record<string, unknown>) => ({
    id: e.id as string,
    cliente: e.cliente as string,
    endereco_entrega: e.endereco_entrega as string,
    pedido_referencia: e.pedido_referencia as string | null,
    nf_saida: e.nf_saida as string | null,
    quantidade: e.quantidade as number,
    peso_kg: e.peso_kg as number | null,
    ordem_entrega: e.ordem_entrega as number | null,
    romaneio_id: e.romaneio_id as string,
    romaneio_codigo: (e.romaneios as Record<string, unknown> | null)?.codigo as string | undefined,
    produto_nome: (e.produtos as Record<string, unknown> | null)?.nome as string | undefined,
  }));
}

export default function Etiquetas() {
  const { toast } = useToast();
  const [fonte, setFonte] = useState<FonteData>("lotes");
  // Produtos manda ?sku=<sku> para já chegar com os lotes daquele produto.
  const [searchParams] = useSearchParams();
  const skuInicial = searchParams.get("sku") ?? "";
  // #225 item 4: "Etiquetar em lote" na tela de tarefas abre ja com os lotes dos produtos
  // das tarefas selecionadas. Formato: ?tarefas=t1,t2&produtos=p1,p2
  const tarefasLote = useMemo(
    () =>
      (searchParams.get("tarefas") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [searchParams]
  );
  const produtosLote = useMemo(
    () =>
      (searchParams.get("produtos") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [searchParams]
  );
  const [searchTerm, setSearchTerm] = useState(skuInicial);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selecaoLoteAberta, setSelecaoLoteAberta] = useState(tarefasLote.length > 0);
  const [tamanho, setTamanho] = useState<TamanhoEtiqueta>("10x15");
  const [volumesPorLote, setVolumesPorLote] = useState(1);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [gerandoVolumes, setGerandoVolumes] = useState(false);

  const lotesQuery = useQuery({
    queryKey: ["etiquetas-lotes"],
    queryFn: fetchLotesList,
    staleTime: 1000 * 60 * 5,
    enabled: fonte === "lotes",
  });
  const entregasQuery = useQuery({
    queryKey: ["etiquetas-entregas"],
    queryFn: fetchEntregasList,
    staleTime: 1000 * 60 * 5,
    enabled: fonte === "entregas",
  });

  const lotes = lotesQuery.data ?? [];
  console.log("DBG_STATE", "dataLen", (lotesQuery.data || []).length, "status", lotesQuery.status, "loading", lotesQuery.isLoading, "err", lotesQuery.error ? "SIM:" + String((lotesQuery.error as any)?.message || lotesQuery.error).slice(0, 100) : "nao", JSON.stringify(lotesQuery.data || []).slice(0, 120));
  const entregas = entregasQuery.data ?? [];
  const loading = lotesQuery.isLoading || entregasQuery.isLoading;
  const erroCarregamento = fonte === "lotes" ? lotesQuery.isError : entregasQuery.isError;
  const erroAtual = (fonte === "lotes" ? lotesQuery.error : entregasQuery.error) as Error | null;
  const recarregarAtual = () =>
    fonte === "lotes" ? lotesQuery.refetch() : entregasQuery.refetch();

  useEffect(() => {
    if (lotesQuery.error) {
      toast({
        title: "Erro ao carregar lotes",
        description: String(lotesQuery.error),
        variant: "destructive",
      });
    }
    if (entregasQuery.error) {
      toast({
        title: "Erro ao carregar entregas",
        description: String(entregasQuery.error),
        variant: "destructive",
      });
    }
  }, [lotesQuery.error, entregasQuery.error, toast]);

  useEffect(() => {
    if (!previewId) {
      const loteInicial = skuInicial ? lotes.find((l) => l.produto_sku === skuInicial) : lotes[0];
      if (fonte === "lotes" && loteInicial) setPreviewId(loteInicial.id);
      else if (fonte === "entregas" && entregas.length > 0) setPreviewId(entregas[0].id);
    }
  }, [lotes, entregas, fonte, previewId, skuInicial]);

  useEffect(() => {
    if (!previewId) {
      setQrUrl(null);
      return;
    }
    let ativo = true;
    const gen = async () => {
      const item =
        fonte === "lotes"
          ? lotes.find((l) => l.id === previewId)
          : entregas.find((e) => e.id === previewId);
      if (!item) return;
      const prefix = fonte === "lotes" ? "MAT" : "ENT";
      const url = await QRCode.toDataURL(gerarCodigoUnico(prefix, item.id), {
        width: 300,
        margin: 1,
      });
      if (ativo) setQrUrl(url);
    };
    gen().catch(() => {
      /* QR falhou: erro ja tratado na tela */
    });
    return () => {
      ativo = false;
    };
  }, [previewId, fonte, lotes, entregas]);

  const filteredLotes = useMemo(() => {
    if (!searchTerm) return lotes;
    const t = searchTerm.toLowerCase();
    return lotes.filter(
      (l) =>
        l.numero_lote.toLowerCase().includes(t) ||
        (l.produto_nome || "").toLowerCase().includes(t) ||
        (l.produto_sku || "").toLowerCase().includes(t) ||
        (l.nf_entrada || "").toLowerCase().includes(t)
    );
  }, [lotes, searchTerm]);
  const filteredEntregas = useMemo(() => {
    if (!searchTerm) return entregas;
    const t = searchTerm.toLowerCase();
    return entregas.filter(
      (e) =>
        e.cliente.toLowerCase().includes(t) ||
        (e.pedido_referencia || "").toLowerCase().includes(t) ||
        (e.nf_saida || "").toLowerCase().includes(t) ||
        (e.romaneio_codigo || "").toLowerCase().includes(t)
    );
  }, [entregas, searchTerm]);
  const currentItems = fonte === "lotes" ? filteredLotes : filteredEntregas;

  // Selecao assistida das tarefas selecionadas: marca so os lotes que pertencem a elas.
  useEffect(() => {
    if (!selecaoLoteAberta || tarefasLote.length === 0) return;
    const ids = new Set(lotes.filter((l) => produtosLote.includes(l.produto_id)).map((l) => l.id));
    if (ids.size === 0) return; // lotes ainda carregando: tenta de novo quando chegarem
    setSelectedIds(ids);
    setSelecaoLoteAberta(false);
  }, [lotes, produtosLote, tarefasLote.length, selecaoLoteAberta]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };
  const selectAll = () => {
    if (selectedIds.size === currentItems.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(currentItems.map((i) => i.id)));
  };

  // Gera (uma unica vez) os volumes fisicos do lote e passa a imprimir o codigo real de cada um.
  const handleCriarVolumes = async () => {
    if (!previewLote) {
      toast({ title: "Selecione um lote", variant: "destructive" });
      return;
    }
    setGerandoVolumes(true);
    try {
      const criados = await criarVolumesDoLote(
        previewLote.id,
        previewLote.quantidade_atual,
        qtdPorVolumeCalculada
      );
      setVolumes(criados);
      toast({
        title: "Volumes gravados",
        description: `${criados.length} volume(s) deste lote com QR proprio.`,
      });
    } catch (err: unknown) {
      toast({
        title: "Erro ao gravar volumes",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    } finally {
      setGerandoVolumes(false);
    }
  };

  const handleGenerate = async (action: "download" | "print") => {
    const ids =
      selectedIds.size > 0 ? selectedIds : previewId ? new Set([previewId]) : new Set<string>();
    if (ids.size === 0) {
      toast({ title: "Selecione ao menos um item", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    try {
      const { width, height } = tamanhos[tamanho];
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: width > height ? "landscape" : "portrait",
        unit: "mm",
        format: [width, height],
      });
      let total = 0;
      if (fonte === "lotes") {
        const codigosPorLote: Record<string, string[]> = {};
        for (const l of lotes.filter((x) => ids.has(x.id))) {
          if (volumes.length > 0 && volumes[0].lote_id === l.id) {
            codigosPorLote[l.id] = volumes.map((v) => v.codigo);
          }
        }
        total = await generateLotePDF(
          doc,
          lotes.filter((l) => ids.has(l.id)),
          tamanho,
          volumesPorLote,
          codigosPorLote
        );
      } else {
        total = await generateEntregaPDF(
          doc,
          entregas.filter((e) => ids.has(e.id)),
          tamanho
        );
      }
      if (action === "download") {
        doc.save(`etiquetas_${fonte}_${tamanho}_${Date.now()}.pdf`);
      } else {
        const blob = doc.output("blob");
        const url = URL.createObjectURL(blob);
        const printWin = window.open(url);
        if (printWin) {
          printWin.addEventListener("load", () => {
            printWin.print();
          });
        }
      }
      toast({
        title: "Etiquetas geradas!",
        description: `${total} etiqueta(s) em ${tamanhos[tamanho].label}`,
      });
    } catch (err: unknown) {
      toast({
        title: "Erro ao gerar",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const previewLote = lotes.find((l) => l.id === previewId) || null;
  const qtdPorVolumeCalculada = previewLote
    ? Math.max(1, Math.ceil(previewLote.quantidade_atual / Math.max(1, volumesPorLote)))
    : 1;
  const previewEntrega = entregas.find((e) => e.id === previewId) || null;

  return (
    <>
      <SEO
        title="Etiquetas"
        path="/etiquetas"
        description="Geração e impressão de etiquetas de identificação (QR/Code128) em múltiplos tamanhos."
      />
      <AppLayout title="Etiquetas QR Code" showBack>
        <div className="space-y-6 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Tag className="h-5 w-5 text-primary" />
                Impressão de Etiquetas
              </h2>
              <p className="text-sm text-muted-foreground">
                Gere etiquetas com QR Code para identificação de materiais e entregas
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => (fonte === "lotes" ? lotesQuery.refetch() : entregasQuery.refetch())}
              disabled={loading}
            >
              <RefreshCw className={`mr-1 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Atualizar
            </Button>
          </div>

          <Tabs value={fonte} onValueChange={(v) => setFonte(v as FonteData)}>
            <TabsList>
              <TabsTrigger value="lotes" className="gap-2">
                <Package className="h-4 w-4" /> Lotes / Materiais
              </TabsTrigger>
              <TabsTrigger value="entregas" className="gap-2">
                <Truck className="h-4 w-4" /> Entregas
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex flex-wrap gap-3">
                <div className="relative min-w-0 flex-1 sm:min-w-[200px]">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    aria-label={
                      fonte === "lotes"
                        ? "Buscar lote, produto, SKU ou NF"
                        : "Buscar cliente, pedido, NF ou romaneio"
                    }
                    placeholder={
                      fonte === "lotes"
                        ? "Buscar lote, produto, SKU, NF..."
                        : "Buscar cliente, pedido, NF, romaneio..."
                    }
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" onClick={selectAll}>
                  {selectedIds.size === currentItems.length && currentItems.length > 0
                    ? "Desmarcar todos"
                    : "Selecionar todos"}
                </Button>
              </div>
              {tarefasLote.length > 0 && (
                <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
                  <p className="font-medium">
                    Etiquetas em lote — {tarefasLote.length} tarefa(s) selecionada(s)
                  </p>
                  <p className="text-muted-foreground">
                    {selectedIds.size > 0
                      ? `${selectedIds.size} lote(s) dos produtos das tarefas selecionadas já marcados.`
                      : "Nenhum lote dos produtos das tarefas selecionadas disponível para etiquetar."}
                  </p>
                </div>
              )}
              <Card>
                <CardHeader className="px-4 py-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span>
                      {fonte === "lotes" ? "Lotes" : "Entregas"} ({currentItems.length})
                    </span>
                    {selectedIds.size > 0 && (
                      <Badge variant="secondary">{selectedIds.size} selecionado(s)</Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="max-h-[400px] overflow-y-auto p-0">
                  {erroCarregamento ? (
                    <ErrorState
                      message={`Não foi possível carregar os registros: ${erroAtual?.message ?? ""}`}
                      onRetry={recarregarAtual}
                    />
                  ) : loading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : currentItems.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      Nenhum registro encontrado
                    </p>
                  ) : fonte === "lotes" ? (
                    filteredLotes.map((lote) => (
                      <div
                        key={lote.id}
                        className={`flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 transition-colors last:border-b-0 hover:bg-accent/50 ${previewId === lote.id ? "bg-accent/30" : ""}`}
                        onClick={() => setPreviewId(lote.id)}
                      >
                        <Checkbox
                          aria-label={lote.produto_nome ?? "Lote"}
                          checked={selectedIds.has(lote.id)}
                          onCheckedChange={() => toggleSelect(lote.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <Package className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {lote.produto_nome || "Produto"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Lote: {lote.numero_lote} • {lote.quantidade_atual} un
                            {lote.nf_entrada && ` • NF: ${lote.nf_entrada}`}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </div>
                    ))
                  ) : (
                    filteredEntregas.map((ent) => (
                      <div
                        key={ent.id}
                        className={`flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 transition-colors last:border-b-0 hover:bg-accent/50 ${previewId === ent.id ? "bg-accent/30" : ""}`}
                        onClick={() => setPreviewId(ent.id)}
                      >
                        <Checkbox
                          aria-label={ent.cliente ?? "Entrega"}
                          checked={selectedIds.has(ent.id)}
                          onCheckedChange={() => toggleSelect(ent.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <Truck className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{ent.cliente}</p>
                          <p className="text-xs text-muted-foreground">
                            {ent.pedido_referencia && `Pedido: ${ent.pedido_referencia} • `}
                            {ent.quantidade} un{ent.nf_saida && ` • NF: ${ent.nf_saida}`}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader className="px-4 py-3">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <QrCode className="h-4 w-4" />
                    Configuração
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="tamanho-da-etiqueta" className="text-xs">
                      Tamanho da etiqueta
                    </Label>
                    <Select value={tamanho} onValueChange={(v) => setTamanho(v as TamanhoEtiqueta)}>
                      <SelectTrigger id="tamanho-da-etiqueta">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(tamanhos).map(([key, val]) => (
                          <SelectItem key={key} value={key}>
                            {(val as { label: string }).label} {key === "10x15" && "⭐"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {fonte === "lotes" && (
                    <div>
                      <Label htmlFor="volumes-por-lote" className="text-xs">
                        Volumes por lote
                      </Label>
                      <Input
                        id="volumes-por-lote"
                        type="number"
                        min={1}
                        max={50}
                        value={volumesPorLote}
                        onChange={(e) =>
                          setVolumesPorLote(
                            Math.max(1, Math.min(50, parseInt(e.target.value) || 1))
                          )
                        }
                      />
                      <p className="mt-1 text-xs text-muted-foreground">
                        Total: {(selectedIds.size || 1) * volumesPorLote} etiqueta(s)
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="mt-2 w-full gap-2"
                        onClick={handleCriarVolumes}
                        disabled={gerandoVolumes || !previewLote}
                      >
                        {gerandoVolumes ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <QrCode className="h-4 w-4" />
                        )}
                        {volumes.length > 0 ? "Regravar volumes" : "Gravar volumes do lote"}
                      </Button>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {volumes.length > 0
                          ? `${volumes.length} volume(s) gravado(s). O QR passa a ser o código do volume — é ele que o operador bipa.`
                          : "Grave os volumes para que cada etiqueta receba o código que o bipe vai conferir."}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="px-4 py-3">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Eye className="h-4 w-4" />
                    Prévia
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {fonte === "lotes" && previewLote ? (
                    <EtiquetaPreviewLote
                      lote={previewLote}
                      tamanho={tamanho}
                      volume={1}
                      totalVolumes={volumesPorLote}
                      qrUrl={qrUrl}
                    />
                  ) : fonte === "entregas" && previewEntrega ? (
                    <EtiquetaPreviewEntrega
                      entrega={previewEntrega}
                      tamanho={tamanho}
                      qrUrl={qrUrl}
                    />
                  ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      Selecione um item para visualizar
                    </p>
                  )}
                </CardContent>
              </Card>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => handleGenerate("download")}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Baixar PDF
                </Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={() => handleGenerate("print")}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Printer className="h-4 w-4" />
                  )}
                  Imprimir
                </Button>
              </div>
            </div>
          </div>
        </div>
      </AppLayout>
    </>
  );
}
