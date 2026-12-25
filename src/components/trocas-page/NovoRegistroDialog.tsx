import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, ArrowLeftRight, Undo2, Loader2 } from "lucide-react";
import type { TrocaDevolucao, TrocaDevolucaoInput, MotivoTD } from "@/hooks/useTrocasDevolucoes";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const motivosDefeito: { value: MotivoTD; label: string }[] = [
  { value: "defeito", label: "Defeito de fabricação" },
  { value: "cor_errada", label: "Cor incorreta" },
  { value: "tamanho_errado", label: "Tamanho errado" },
  { value: "quantidade_errada", label: "Quantidade divergente" },
  { value: "produto_errado", label: "Produto incorreto" },
  { value: "avaria_transporte", label: "Avaria no transporte" },
  { value: "desistencia", label: "Desistência" },
  { value: "outro", label: "Outro" },
];

interface NovoRegistroDialogProps {
  onSave: (input: TrocaDevolucaoInput) => Promise<TrocaDevolucao | null>;
  saving: boolean;
}

export function NovoRegistroDialog({ onSave, saving }: NovoRegistroDialogProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [tipo, setTipo] = useState<"troca" | "devolucao">("troca");
  const [pedido, setPedido] = useState("");
  const [cliente, setCliente] = useState("");
  const [produto, setProduto] = useState("");
  const [sku, setSku] = useState("");
  const [quantidade, setQuantidade] = useState("");
  // F148: sem valor unitario o valor_total nunca era calculado e os KPIs de valor ficavam em R$ 0,00.
  const [valorUnitario, setValorUnitario] = useState("");
  const [fornecedor, setFornecedor] = useState("");
  const [motivo, setMotivo] = useState<MotivoTD>("defeito");
  const [descricaoProblema, setDescricaoProblema] = useState("");

  // F140: "10" no type=number e "" quando o campo fica invalido ("1e5", "0.4", "-3"); parseInt virava
  // NaN, 0 ou truncava a fracao sem aviso e a linha ia para o banco com quantidade errada.
  const quantidadeInteira = Number(quantidade);

  // F296: valor_unitario era limpo no reset mas nunca ia no input — o hook
  // calculava valor_total a partir dele e o gravava como undefined, deixando os
  // KPIs de valor em R$ 0,00. Aceita vazio (desconhecido) e recusa negativo.
  const valorUnitarioNumero = valorUnitario.trim() === "" ? undefined : Number(valorUnitario);

  const handleSave = async () => {
    if (!pedido.trim()) {
      toast.error("Informe o numero do pedido");
      return;
    }
    if (!cliente.trim()) {
      toast.error("Informe o cliente");
      return;
    }
    if (!produto.trim()) {
      toast.error("Informe o produto");
      return;
    }
    if (!Number.isInteger(quantidadeInteira) || quantidadeInteira < 1) {
      toast.error("Quantidade deve ser um numero inteiro maior que zero");
      return;
    }
    if (
      valorUnitarioNumero !== undefined &&
      (!Number.isFinite(valorUnitarioNumero) || valorUnitarioNumero < 0)
    ) {
      toast.error("Valor unitario deve ser um numero maior ou igual a zero");
      return;
    }
    const salvo = await onSave({
      tipo,
      pedido: pedido.trim(),
      cliente: cliente.trim(),
      produto: produto.trim(),
      sku: sku.trim() || undefined,
      quantidade: quantidadeInteira,
      valor_unitario: valorUnitarioNumero,
      fornecedor: fornecedor.trim() || undefined,
      motivo,
      descricao_problema: descricaoProblema.trim() || undefined,
    });
    // Sem esta guarda o dialogo fechava e limpava os campos mesmo quando a gravacao
    // falhava: o operador perdia tudo o que digitou e nao havia registro no banco.
    if (!salvo) return;
    setOpen(false);
    setTipo("troca");
    setPedido("");
    setCliente("");
    setProduto("");
    setSku("");
    setQuantidade("");
    setValorUnitario("");
    setFornecedor("");
    setMotivo("defeito");
    setDescricaoProblema("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Novo Registro
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar Troca/Devolução</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (saving) return;
            handleSave();
          }}
        >
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select value={tipo} onValueChange={(v) => setTipo(v as "troca" | "devolucao")}>
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="troca">
                    <div className="flex items-center gap-2">
                      <ArrowLeftRight className="h-4 w-4" />
                      Troca
                    </div>
                  </SelectItem>
                  <SelectItem value="devolucao">
                    <div className="flex items-center gap-2">
                      <Undo2 className="h-4 w-4" />
                      Devolução
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pedido">Pedido *</Label>
                <Input
                  id="pedido"
                  placeholder="Número do pedido"
                  value={pedido}
                  onChange={(e) => setPedido(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cliente">Cliente *</Label>
                <Input
                  id="cliente"
                  placeholder="Nome do cliente"
                  value={cliente}
                  onChange={(e) => setCliente(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="produto">Produto *</Label>
                <Input
                  id="produto"
                  placeholder="Nome do produto"
                  value={produto}
                  onChange={(e) => setProduto(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  placeholder="SKU-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantidade">Quantidade *</Label>
                <Input
                  id="quantidade"
                  type="number"
                  placeholder="0"
                  min={1}
                  step={1}
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fornecedor">Fornecedor</Label>
                <Input
                  id="fornecedor"
                  placeholder="Nome do fornecedor"
                  value={fornecedor}
                  onChange={(e) => setFornecedor(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="valor-unitario">{t("trocas.valorUnitario")}</Label>
              <Input
                id="valor-unitario"
                type="number"
                min={0}
                step="0.01"
                placeholder="0,00"
                value={valorUnitario}
                onChange={(e) => setValorUnitario(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motivo">Motivo *</Label>
              <Select value={motivo} onValueChange={(v) => setMotivo(v as MotivoTD)}>
                <SelectTrigger id="motivo">
                  <SelectValue placeholder="Selecione o motivo" />
                </SelectTrigger>
                <SelectContent>
                  {motivosDefeito.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="descricao-do-problema">Descrição do Problema</Label>
              <Textarea
                id="descricao-do-problema"
                placeholder="Descreva o problema em detalhes..."
                value={descricaoProblema}
                onChange={(e) => setDescricaoProblema(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving || !pedido || !cliente || !produto || !quantidade}
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Registrar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
