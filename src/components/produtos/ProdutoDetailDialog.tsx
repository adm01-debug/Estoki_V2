import { semLoteDeProva } from "@/lib/contagemDoLote";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { logger } from "@/utils/logger";
import { ErrorState } from "@/components/common/AsyncStates";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  History,
  Info,
  Package,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCcw,
  Loader2,
  Pencil,
  Archive,
  ArchiveRestore,
} from "lucide-react";
import type { ReactNode } from "react";

import type { Produto } from "@/types/product";
import { VersionHistory } from "@/components/versioning";
import { BarcodeDisplay } from "@/components/wms/BarcodeDisplay";

interface Props {
  produto: Produto | null;
  onClose: () => void;
  getCurvaBadge: (curva?: string | null) => ReactNode;
  onEdit?: (produto: Produto) => void;
  // Inativacao logica (etapas 118/119): o produto sai do catalogo mas continua existindo para
  // nao quebrar lotes e movimentos. So admin/supervisor veem o botao (a tela decide pelo papel).
  onInativar?: (produto: Produto) => void;
  onReativar?: (produto: Produto) => void;
  alternandoStatus?: boolean;
  abaInicial?: "detalhes" | "historico";
}

export function ProdutoDetailDialog({
  produto,
  onClose,
  getCurvaBadge,
  onEdit,
  onInativar,
  onReativar,
  alternandoStatus,
  abaInicial = "detalhes",
}: Props) {
  const { t } = useTranslation();
  const {
    data: historico,
    isLoading: loadingHist,
    isError: erroHistorico,
    error: erroHistoricoObj,
    refetch: recarregarHistorico,
  } = useQuery({
    queryKey: ["produto-historico", produto?.id],
    queryFn: async () => {
      if (!produto?.id) return [];
      // F379: a aba baixava a tabela inteira sem teto nem paginacao; produto com anos de
      // movimentacao travava o dialogo.
      const { linhas, truncado } = await buscarPaginado<Record<string, any>>((de, ate) =>
        supabase
          .from("rastreamento_historico")
          .select("*, lote:lotes(eh_teste)")
          .eq("produto_id", produto.id)
          .order("data_evento", { ascending: false })
          .order("id")
          .range(de, ate)
      );
      if (truncado)
        logger.warn("Historico do produto truncado no teto de paginacao", {
          produtoId: produto.id,
        });
      return semLoteDeProva(linhas);
    },
    enabled: !!produto?.id,
  });

  return (
    <Dialog open={!!produto} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {produto?.nome}
            {produto && !produto.ativo && (
              <Badge variant="secondary">{t("produtos.inativo")}</Badge>
            )}
            {produto?.ativo && produto.ativo_origem === false && (
              <Badge variant="outline">{t("produtos.inativoNoCatalogo")}</Badge>
            )}
          </DialogTitle>
          <DialogDescription>SKU: {produto?.sku}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue={abaInicial} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="detalhes" className="gap-2">
              <Info className="h-4 w-4" /> Detalhes
            </TabsTrigger>
            <TabsTrigger value="historico" className="gap-2">
              <History className="h-4 w-4" /> Histórico
            </TabsTrigger>
          </TabsList>

          <TabsContent value="detalhes" className="space-y-4 py-4">
            {produto && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="rounded-lg bg-muted/50 p-2">
                    <span className="text-xs text-muted-foreground">Unidade</span>
                    <p className="font-medium">{produto.unidade || "-"}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <span className="text-xs text-muted-foreground">Curva ABC</span>
                    <div className="mt-1">{getCurvaBadge(produto.curva_abc)}</div>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <span className="text-xs text-muted-foreground">Estoque Mín/Máx</span>
                    <p className="font-medium">
                      {produto.estoque_minimo ?? "0"} / {produto.estoque_maximo ?? "∞"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <span className="text-xs text-muted-foreground">Ponto de Pedido</span>
                    <p className="font-medium">{produto.ponto_pedido ?? "-"}</p>
                  </div>
                </div>

                {produto.descricao && (
                  <div className="border-t pt-2">
                    <span className="text-sm text-muted-foreground">Descrição</span>
                    <p className="mt-1 text-sm leading-relaxed">{produto.descricao}</p>
                  </div>
                )}

                {produto.fornecedor_principal && (
                  <div className="border-t pt-2">
                    <span className="text-sm text-muted-foreground">Fornecedor Principal</span>
                    <p className="mt-1 text-sm font-medium">{produto.fornecedor_principal}</p>
                  </div>
                )}

                {produto.barcode && (
                  <div className="border-t pt-2">
                    <span className="text-sm text-muted-foreground">Código de Barras</span>
                    <div className="mt-1 flex justify-center rounded-lg bg-muted/50 p-2">
                      <BarcodeDisplay
                        value={produto.barcode}
                        format={produto.barcode.length === 13 ? "EAN13" : "CODE128"}
                        height={56}
                        width={1.5}
                        fontSize={11}
                        className="max-w-full rounded"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="historico" className="py-4">
            <ScrollArea className="h-[300px] pr-4">
              {erroHistorico ? (
                <div className="flex h-full items-center justify-center">
                  <ErrorState
                    message={`Não foi possível carregar o histórico: ${(erroHistoricoObj as Error).message}`}
                    onRetry={() => recarregarHistorico()}
                  />
                </div>
              ) : loadingHist ? (
                <div className="flex h-full items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : historico && historico.length > 0 ? (
                <div className="space-y-4">
                  {historico.map((event) => (
                    <div key={event.id} className="relative border-l pb-4 pl-6 last:pb-0">
                      <div className="absolute top-0 left-[-9px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-primary bg-background">
                        {["recebimento_nf", "devolucao", "armazenamento"].includes(
                          event.tipo_evento
                        ) ? (
                          <ArrowDownLeft className="h-2 w-2 text-success" />
                        ) : ["saida_transporte", "entrega", "separacao", "carregamento"].includes(
                            event.tipo_evento
                          ) ? (
                          <ArrowUpRight className="h-2 w-2 text-destructive" />
                        ) : (
                          <RefreshCcw className="h-2 w-2 text-primary" />
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-start justify-between">
                          <span className="text-xs font-semibold">{event.descricao}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {format(new Date(event.data_evento), "dd/MM HH:mm", { locale: ptBR })}
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          Qtd: {event.quantidade || 0} | Local: {event.localizacao || "-"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
                  <Package className="mb-2 h-8 w-8 opacity-20" />
                  <p className="text-sm">Nenhum evento registrado</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>

        {produto && (
          <DialogFooter className="gap-2">
            {onEdit && (
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => onEdit(produto)}
                data-testid="produto-editar"
              >
                <Pencil className="h-4 w-4" />
                Editar produto
              </Button>
            )}
            {produto.ativo && onInativar && (
              <Button
                variant="outline"
                className="gap-2 text-destructive"
                onClick={() => onInativar(produto)}
                disabled={alternandoStatus}
                data-testid="produto-inativar"
              >
                <Archive className="h-4 w-4" />
                Inativar produto
              </Button>
            )}
            {!produto.ativo && onReativar && (
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => onReativar(produto)}
                disabled={alternandoStatus}
                data-testid="produto-reativar"
              >
                <ArchiveRestore className="h-4 w-4" />
                Reativar produto
              </Button>
            )}
            <VersionHistory entityType="produtos" entityId={produto.id} />
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
