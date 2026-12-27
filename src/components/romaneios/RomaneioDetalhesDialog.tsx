import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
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
import { Truck, Package, Plus, Trash2, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type {
  Romaneio,
  StatusRomaneio,
  StatusEntrega,
  RomaneioItemInput,
} from "@/features/shipping/hooks/useRomaneios";

const statusConfig: Record<StatusRomaneio, { label: string; color: string }> = {
  rascunho: { label: "Rascunho", color: "bg-muted text-muted-foreground hover:bg-muted" },
  confirmado: { label: "Confirmado", color: "bg-info text-info-foreground" },
  em_transito: { label: "Em Trânsito", color: "bg-info text-info-foreground" },
  entregue: { label: "Entregue", color: "bg-success text-success-foreground" },
  parcial: { label: "Parcial", color: "bg-warning text-warning-foreground" },
  cancelado: { label: "Cancelado", color: "bg-muted text-muted-foreground hover:bg-muted" },
};

const statusEntregaConfig: Record<
  StatusEntrega,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pendente: { label: "Pendente", variant: "secondary" },
  em_rota: { label: "Em Rota", variant: "default" },
  entregue: { label: "Entregue", variant: "default" },
  recusado: { label: "Recusado", variant: "destructive" },
  parcial: { label: "Parcial", variant: "outline" },
  reagendado: { label: "Reagendado", variant: "secondary" },
};

const ITEM_VAZIO: RomaneioItemInput = {
  cliente: "",
  endereco_entrega: "",
  telefone_cliente: "",
  quantidade: 1,
  peso_kg: undefined,
  nf_saida: "",
  observacoes: "",
};

interface RomaneioDetalhesDialogProps {
  romaneio: Romaneio | null;
  onClose: () => void;
  onFinalizarEntrega: (
    romaneioId: string,
    itemId: string,
    status: StatusEntrega
  ) => Promise<void> | void;
  onAdicionarItem?: (romaneioId: string, item: RomaneioItemInput) => Promise<void>;
  onRemoverItem?: (romaneioId: string, itemId: string) => Promise<void>;
  /** Rastreio por lote: `lote_id` -> {transportadora, rastreio}. Vem da remessa gravada pelo aviso do Loggi. */
  rastreioPorLote?: Record<string, { transportadora?: string | null; rastreio?: string | null }>;
}

export function RomaneioDetalhesDialog({
  romaneio,
  onClose,
  onFinalizarEntrega,
  onAdicionarItem,
  onRemoverItem,
  rastreioPorLote,
}: RomaneioDetalhesDialogProps) {
  const { t } = useTranslation();
  const [entregandoItemId, setEntregandoItemId] = useState<string | null>(null);
  const [removendoItemId, setRemovendoItemId] = useState<string | null>(null);
  const [adicionando, setAdicionando] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [novoItem, setNovoItem] = useState<RomaneioItemInput>(ITEM_VAZIO);

  if (!romaneio) return null;

  const config = statusConfig[romaneio.status as StatusRomaneio];
  const isRascunho = romaneio.status === "rascunho";

  const finalizarEntrega = async (itemId: string, status: StatusEntrega) => {
    setEntregandoItemId(itemId);
    try {
      await onFinalizarEntrega(romaneio.id, itemId, status);
    } finally {
      setEntregandoItemId(null);
    }
  };

  const handleAdicionarItem = async () => {
    if (!onAdicionarItem || !novoItem.cliente || !novoItem.endereco_entrega) return;
    setAdicionando(true);
    try {
      await onAdicionarItem(romaneio.id, novoItem);
      setNovoItem(ITEM_VAZIO);
      setMostrarFormulario(false);
    } finally {
      setAdicionando(false);
    }
  };

  const handleRemoverItem = async (itemId: string) => {
    if (!onRemoverItem) return;
    setRemovendoItemId(itemId);
    try {
      await onRemoverItem(romaneio.id, itemId);
    } finally {
      setRemovendoItemId(null);
    }
  };

  return (
    <Dialog open={!!romaneio} onOpenChange={() => onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[85vh] max-w-3xl overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Romaneio {romaneio.codigo}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Motorista</p>
              <p className="font-medium">{romaneio.motorista || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Placa</p>
              <p className="font-medium">{romaneio.placa_veiculo || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge className={config.color}>{config.label}</Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Previsão</p>
              <p className="font-medium">
                {romaneio.data_prevista_entrega
                  ? format(new Date(romaneio.data_prevista_entrega), "dd/MM/yyyy", { locale: ptBR })
                  : "-"}
              </p>
            </div>
          </div>

          {romaneio.itens && romaneio.itens.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Destinatário</TableHead>
                    <TableHead>Endereço</TableHead>
                    <TableHead>Volumes</TableHead>
                    <TableHead>{t("fluxo.transportadora.rastreio")}</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="sticky right-0 bg-background before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {romaneio.itens.map((item: any) => {
                    const itemStatus = (item.status || "pendente") as StatusEntrega;
                    const entregaConfig = statusEntregaConfig[itemStatus];
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.cliente}</TableCell>
                        <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                          {item.endereco_entrega}
                        </TableCell>
                        <TableCell>{item.quantidade}</TableCell>
                        <TableCell className="text-sm">
                          {(() => {
                            const rastreio = item.lote_id
                              ? rastreioPorLote?.[item.lote_id]
                              : undefined;
                            if (!rastreio) return <span className="text-muted-foreground">-</span>;
                            return (
                              <>
                                <span className="block font-mono text-xs">
                                  {rastreio.rastreio || t("fluxo.transportadora.semDado")}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                  {rastreio.transportadora || t("fluxo.transportadora.semDado")}
                                </span>
                              </>
                            );
                          })()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={entregaConfig.variant}>{entregaConfig.label}</Badge>
                        </TableCell>
                        <TableCell className="sticky right-0 bg-background before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                          {isRascunho && onRemoverItem ? (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              disabled={removendoItemId === item.id}
                              onClick={() => handleRemoverItem(item.id)}
                              aria-label="Remover item"
                            >
                              {removendoItemId === item.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          ) : (
                            romaneio.status === "em_transito" &&
                            itemStatus === "pendente" && (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="default"
                                  disabled={entregandoItemId === item.id}
                                  onClick={() => finalizarEntrega(item.id, "entregue")}
                                >
                                  Entregue
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={entregandoItemId === item.id}
                                  onClick={() => finalizarEntrega(item.id, "recusado")}
                                >
                                  Recusado
                                </Button>
                              </div>
                            )
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              <Package className="mx-auto mb-2 h-8 w-8" />
              <p>Nenhum item neste romaneio</p>
            </div>
          )}

          {isRascunho && onAdicionarItem && (
            <div className="space-y-3">
              {mostrarFormulario ? (
                <div className="space-y-3 rounded-lg border p-4">
                  <p className="text-sm font-medium">Novo item</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="novo-cliente">Destinatário *</Label>
                      <Input
                        id="novo-cliente"
                        value={novoItem.cliente}
                        onChange={(e) => setNovoItem((p) => ({ ...p, cliente: e.target.value }))}
                        placeholder="Nome do destinatário"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="novo-telefone">Telefone</Label>
                      <Input
                        id="novo-telefone"
                        value={novoItem.telefone_cliente ?? ""}
                        onChange={(e) =>
                          setNovoItem((p) => ({ ...p, telefone_cliente: e.target.value }))
                        }
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <Label htmlFor="novo-endereco">Endereço de entrega *</Label>
                      <Input
                        id="novo-endereco"
                        value={novoItem.endereco_entrega}
                        onChange={(e) =>
                          setNovoItem((p) => ({ ...p, endereco_entrega: e.target.value }))
                        }
                        placeholder="Rua, número, bairro, cidade"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="novo-qtd">Volumes *</Label>
                      <Input
                        id="novo-qtd"
                        type="number"
                        min={1}
                        value={novoItem.quantidade}
                        onChange={(e) =>
                          setNovoItem((p) => ({ ...p, quantidade: Number(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="novo-peso">Peso (kg)</Label>
                      <Input
                        id="novo-peso"
                        type="number"
                        min={0}
                        step={0.001}
                        value={novoItem.peso_kg ?? ""}
                        onChange={(e) =>
                          setNovoItem((p) => ({
                            ...p,
                            peso_kg: e.target.value ? Number(e.target.value) : undefined,
                          }))
                        }
                        placeholder="0.000"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="novo-nf">NF de saída</Label>
                      <Input
                        id="novo-nf"
                        value={novoItem.nf_saida ?? ""}
                        onChange={(e) => setNovoItem((p) => ({ ...p, nf_saida: e.target.value }))}
                        placeholder="000000"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="novo-obs">Observações</Label>
                      <Input
                        id="novo-obs"
                        value={novoItem.observacoes ?? ""}
                        onChange={(e) =>
                          setNovoItem((p) => ({ ...p, observacoes: e.target.value }))
                        }
                        placeholder="Opcional"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setMostrarFormulario(false);
                        setNovoItem(ITEM_VAZIO);
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      size="sm"
                      disabled={adicionando || !novoItem.cliente || !novoItem.endereco_entrega}
                      onClick={() => void handleAdicionarItem()}
                    >
                      {adicionando ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="mr-2 h-4 w-4" />
                      )}
                      Adicionar
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMostrarFormulario(true)}
                  className="w-full"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Adicionar item
                </Button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
