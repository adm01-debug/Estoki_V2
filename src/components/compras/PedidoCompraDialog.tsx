import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { totalDosItens, type Fornecedor, type NovoPedido } from "@/services/comprasService";

interface LinhaItem {
  sku: string;
  quantity: string;
  unitPrice: string;
}

const LINHA_VAZIA: LinhaItem = { sku: "", quantity: "1", unitPrice: "0" };

interface PedidoFormProps {
  fornecedores: Fornecedor[];
  salvando: boolean;
  onCriar: (novo: NovoPedido) => void;
}

function PedidoForm({ fornecedores, salvando, onCriar }: PedidoFormProps) {
  const { t } = useTranslation();
  const [supplierId, setSupplierId] = useState("");
  const [entrega, setEntrega] = useState("");
  const [notas, setNotas] = useState("");
  const [linhas, setLinhas] = useState<LinhaItem[]>([{ ...LINHA_VAZIA }]);
  const [erro, setErro] = useState(false);

  const itens = linhas.map((l) => ({
    sku: l.sku.trim() || undefined,
    quantity: Number(l.quantity) || 0,
    unitPrice: Math.max(0, Number(l.unitPrice) || 0),
  }));
  const total = totalDosItens(itens);

  const mudar = (i: number, campo: keyof LinhaItem, valor: string) =>
    setLinhas((atual) => atual.map((l, k) => (k === i ? { ...l, [campo]: valor } : l)));

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (salvando || !supplierId) return;
    if (itens.some((i) => i.quantity <= 0)) return setErro(true);
    setErro(false);
    onCriar({ supplierId, items: itens, expectedDelivery: entrega || undefined, notes: notas });
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div className="space-y-2">
        <Label>{t("compras.form.fornecedor")}</Label>
        <Select value={supplierId} onValueChange={setSupplierId}>
          <SelectTrigger aria-label={t("compras.form.fornecedor")}>
            <SelectValue placeholder={t("compras.form.selecione")} />
          </SelectTrigger>
          <SelectContent>
            {fornecedores.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {fornecedores.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("compras.form.semFornecedores")}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="po-entrega">{t("compras.form.entrega")}</Label>
        <Input
          id="po-entrega"
          type="date"
          value={entrega}
          onChange={(e) => setEntrega(e.target.value)}
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">{t("compras.form.itens")}</legend>
        {linhas.map((l, i) => (
          <div key={i} className="grid grid-cols-[1fr_5rem_6rem_auto] items-center gap-2">
            <Input
              aria-label={t("compras.form.sku")}
              placeholder={t("compras.form.sku")}
              value={l.sku}
              onChange={(e) => mudar(i, "sku", e.target.value)}
            />
            <Input
              aria-label={t("compras.form.quantidade")}
              type="number"
              min={1}
              value={l.quantity}
              onChange={(e) => mudar(i, "quantity", e.target.value)}
            />
            <Input
              aria-label={t("compras.form.preco")}
              type="number"
              min={0}
              step="0.01"
              value={l.unitPrice}
              onChange={(e) => mudar(i, "unitPrice", e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("compras.form.removerItem")}
              disabled={linhas.length === 1}
              onClick={() => setLinhas((a) => a.filter((_, k) => k !== i))}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => setLinhas((a) => [...a, { ...LINHA_VAZIA }])}
        >
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("compras.form.adicionarItem")}
        </Button>
        {erro && (
          <p role="alert" className="text-sm text-destructive">
            {t("compras.form.itemInvalido")}
          </p>
        )}
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="po-notas">{t("compras.form.observacoes")}</Label>
        <Textarea id="po-notas" value={notas} onChange={(e) => setNotas(e.target.value)} />
      </div>
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-sm text-muted-foreground">{t("compras.form.total")}</span>
        <span className="text-lg font-semibold text-foreground">
          {total.toLocaleString(undefined, { style: "currency", currency: "BRL" })}
        </span>
      </div>
      <Button type="submit" className="min-h-12 w-full" disabled={salvando || !supplierId}>
        {salvando ? t("compras.form.salvando") : t("compras.form.salvar")}
      </Button>
    </form>
  );
}

interface PedidoCompraDialogProps extends PedidoFormProps {
  open: boolean;
  onOpenChange: (aberto: boolean) => void;
}

export function PedidoCompraDialog({ open, onOpenChange, ...resto }: PedidoCompraDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("compras.form.titulo")}</DialogTitle>
          <DialogDescription>{t("compras.form.descricao")}</DialogDescription>
        </DialogHeader>
        <PedidoForm {...resto} />
      </DialogContent>
    </Dialog>
  );
}
