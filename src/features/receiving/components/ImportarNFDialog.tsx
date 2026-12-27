import { supabase } from "@/integrations/supabase/client";
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, FileText, Check, AlertTriangle, Package, Building2, Truck } from "lucide-react";
import { toast } from "sonner";
import { parseNFeXML, NFeParsed, validateNFeXML } from "@/utils/parseNFXML";
import { buscarLotesDaNota, type LoteDaNota } from "../utils/lotesDaNota";
import { PerguntaNotaRepetida } from "./PerguntaNotaRepetida";
interface ImportarNFDialogProps {
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function ImportarNFDialog({ trigger, onSuccess }: ImportarNFDialogProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [nfeData, setNfeData] = useState<NFeParsed | null>(null);
  // E-130: o XML original e o rastro fiscal do documento; guardar aqui permite enviar
  // `xml_content` na RPC (antes chegava vazio e a nota ficava sem o arquivo de origem).
  const [xmlTexto, setXmlTexto] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  /** Lotes que a nota já tem: enquanto houver, a janela pergunta em vez de importar. */
  const [lotesDaNota, setLotesDaNota] = useState<LoteDaNota[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".xml")) {
      setError("Por favor, selecione um arquivo XML");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const text = await file.text();
      const validation = validateNFeXML(text);

      if (!validation.valid) {
        setError(validation.error || "XML inválido");
        setNfeData(null);
        return;
      }

      const parsed = parseNFeXML(text);
      setXmlTexto(text);
      setNfeData(parsed);
      toast.success("NF-e carregada com sucesso!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar XML");
      setNfeData(null);
    } finally {
      setLoading(false);
    }
  };

  // Primeiro o material que chegou sem nota; respondido, os lotes que a nota já tem.
  const semNota = lotesDaNota.some((l) => l.sem_nota);

  /**
   * `mesmaNota` é a resposta quando a nota já tem lote; sem ela, a janela pergunta.
   * `outroMaterial`: o que chegou sem nota não é desta nota.
   */
  const handleImport = async (mesmaNota?: boolean, outroMaterial = false) => {
    if (!nfeData) return;

    setLoading(true);
    try {
      // F028: a nota era gravada item a item e, se um SKU nao existisse em produtos,
      // a importacao lancava no meio do laco com o documento e metade dos itens ja
      // gravados. A retentativa entao colidia com access_key UNIQUE (23505) e o usuario
      // ficava sem saida. Agora nenhum SKU desconhecido passa daqui.
      const codigos = nfeData.produtos.flatMap((p) => [p.codigo, p.ean]).filter(Boolean);
      const { data: existentes, error: skuError } = await supabase
        .from("produtos")
        .select("sku")
        .in("sku", codigos)
        .limit(500);
      if (skuError) throw skuError;
      const skusConhecidos = new Set((existentes ?? []).map((p) => p.sku));
      const desconhecidos = nfeData.produtos
        .filter((p) => !skusConhecidos.has(p.codigo) && !skusConhecidos.has(p.ean))
        .map((p) => p.codigo);
      if (desconhecidos.length > 0) {
        throw new Error(
          `Cadastre os produtos antes de importar. SKUs sem cadastro: ${desconhecidos.join(", ")}`
        );
      }

      if (mesmaNota === undefined) {
        const daNota = await buscarLotesDaNota(nfeData.numero);
        const doXml = daNota.filter((l) => codigos.includes(l.sku));
        const pendentes = outroMaterial ? [] : doXml.filter((l) => l.sem_nota);
        const existentes = pendentes.length > 0 ? pendentes : doXml.filter((l) => !l.sem_nota);
        setLotesDaNota(existentes);
        if (existentes.length > 0) return;
      }

      // 1. Documento, itens e lotes entram numa unica chamada (etapa 207/F028): antes eram N+2
      // escritas independentes e uma falha no meio deixava cabecalho + parte dos itens gravados,
      // com a retentativa colidindo em access_key UNIQUE. A RPC e transacional e idempotente por
      // chave de acesso: reimportar o mesmo XML atualiza o documento em vez de duplicar.
      const { error: rpcError } = await supabase.rpc("import_nfe", {
        p_payload: {
          chave_acesso: nfeData.chaveAcesso,
          numero: nfeData.numero,
          serie: nfeData.serie,
          data_emissao: nfeData.dataEmissao.toISOString(),
          emitente: {
            cnpj: nfeData.emitente.cnpj,
            razao_social: nfeData.emitente.razaoSocial,
          },
          valor_total: nfeData.totais.valorTotal,
          xml_content: xmlTexto,
          ...(mesmaNota === undefined ? {} : { mesma_nota: mesmaNota }),
          itens: nfeData.produtos.map((produto) => ({
            codigo: produto.codigo,
            ean: produto.ean || null,
            descricao: produto.descricao,
            quantidade: produto.quantidade,
            valor_unitario: produto.valorUnitario,
            valor_total: produto.valorTotal,
          })),
        },
      });

      if (rpcError) throw rpcError;

      toast.success(`${nfeData.produtos.length} itens da NF-e nº ${nfeData.numero} importados!`);
      setOpen(false);
      handleReset();
      onSuccess?.();
    } catch (err) {
      toast.error(
        "Erro ao importar NF-e: " + (err instanceof Error ? err.message : "Erro desconhecido")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setNfeData(null);
    setXmlTexto("");
    setError(null);
    setLotesDaNota([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  };

  const formatCNPJ = (cnpj: string) => {
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Importar NF-e
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="flex max-h-[90vh] max-w-4xl flex-col overflow-hidden"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Importar Nota Fiscal Eletrônica (XML)
          </DialogTitle>
        </DialogHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            if (loading) return;
            void handleImport();
          }}
        >
          <div className="flex-1 overflow-hidden">
            {!nfeData ? (
              <div className="space-y-4">
                <div
                  className="group cursor-pointer rounded-3xl border-4 border-dashed border-primary/20 bg-muted/20 p-12 text-center transition-all hover:border-primary/40 hover:bg-muted/30"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 transition-transform group-hover:scale-110">
                    <Upload className="h-10 w-10 text-primary" />
                  </div>
                  <Label htmlFor="nf-file" className="cursor-pointer">
                    <span className="text-2xl font-black tracking-tight text-foreground">
                      Importação Inteligente de NF-e
                    </span>
                    <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                      Arraste o XML da nota ou clique para selecionar. O sistema extrairá
                      automaticamente fornecedor, produtos, quantidades e impostos.
                    </p>
                  </Label>
                  <Input
                    id="nf-file"
                    ref={fileInputRef}
                    type="file"
                    accept=".xml"
                    className="hidden"
                    onChange={handleFileSelect}
                    disabled={loading}
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    <span>{error}</span>
                  </div>
                )}

                {loading && (
                  <div className="py-4 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    <p className="mt-2 text-muted-foreground">Processando XML...</p>
                  </div>
                )}
              </div>
            ) : (
              <ScrollArea className="h-[60vh]">
                <div className="space-y-4 pr-4">
                  {/* Cabeçalho da NF */}
                  <Card>
                    <CardContent className="pt-4">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold">NF-e Nº {nfeData.numero}</h3>
                          <p className="text-sm text-muted-foreground">
                            Série {nfeData.serie} •{" "}
                            {nfeData.dataEmissao.toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                        <Badge variant="outline" className="border-success text-success">
                          <Check className="mr-1 h-3 w-3" />
                          XML Válido
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                        <div className="flex items-start gap-2">
                          <Building2 className="mt-1 h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Emitente</p>
                            <p>{nfeData.emitente.razaoSocial}</p>
                            <p className="text-muted-foreground">
                              CNPJ: {formatCNPJ(nfeData.emitente.cnpj)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <Truck className="mt-1 h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Transporte</p>
                            <p>
                              {nfeData.transporte.transportadora?.razaoSocial || "Não informado"}
                            </p>
                            {nfeData.transporte.volumes && (
                              <p className="text-muted-foreground">
                                {nfeData.transporte.volumes.quantidade} volume(s) •
                                {nfeData.transporte.volumes.pesoBruto.toFixed(2)} kg
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Produtos */}
                  <Card>
                    <CardContent className="pt-4">
                      <div className="mb-4 flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        <h3 className="font-semibold">
                          Produtos ({nfeData.produtos.length} itens)
                        </h3>
                      </div>

                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Código</TableHead>
                            <TableHead>Descrição</TableHead>
                            <TableHead className="text-right">Qtd</TableHead>
                            <TableHead className="text-right">Valor Unit.</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {nfeData.produtos.map((produto, index) => (
                            <TableRow key={`${produto.codigo ?? "item"}-${index}`}>
                              <TableCell className="font-mono text-xs">{produto.codigo}</TableCell>
                              <TableCell
                                className="max-w-[200px] truncate"
                                title={produto.descricao}
                              >
                                {produto.descricao}
                              </TableCell>
                              <TableCell className="text-right">
                                {produto.quantidade} {produto.unidade}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatCurrency(produto.valorUnitario)}
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCurrency(produto.valorTotal)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <div className="mt-4 flex justify-end border-t pt-4">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Valor Total da NF</p>
                          <p className="text-xl font-bold">
                            {formatCurrency(nfeData.totais.valorTotal)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {nfeData.informacoesComplementares && (
                    <Card>
                      <CardContent className="pt-4">
                        <h3 className="mb-2 font-semibold">Informações Complementares</h3>
                        <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                          {nfeData.informacoesComplementares}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </ScrollArea>
            )}
          </div>

          {nfeData && lotesDaNota.length > 0 && (
            <PerguntaNotaRepetida
              titulo={t(semNota ? "chegada.haMaterialSemNota" : "chegada.notaRepetida", {
                nota: nfeData.numero,
              })}
              lotes={lotesDaNota}
              enviando={loading}
              pergunta={t(semNota ? "chegada.perguntaSemNota" : "chegada.perguntaImportar", {
                nota: nfeData.numero,
              })}
              mesma={t(semNota ? "chegada.informarAntes" : "chegada.mesmaNota")}
              outra={t(semNota ? "chegada.outroMaterial" : "chegada.outraNota")}
              onMesma={() => {
                if (!semNota) return void handleImport(true);
                handleReset();
                setOpen(false);
              }}
              onOutra={() => void (semNota ? handleImport(undefined, true) : handleImport(false))}
            />
          )}

          <DialogFooter className="gap-2">
            {nfeData ? (
              <>
                <Button type="button" variant="outline" onClick={handleReset} disabled={loading}>
                  Selecionar outro arquivo
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Importando..." : `Importar ${nfeData.produtos.length} itens`}
                </Button>
              </>
            ) : (
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
