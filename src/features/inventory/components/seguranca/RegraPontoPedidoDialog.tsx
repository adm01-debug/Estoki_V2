import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useRegrasPontoPedido } from "../../hooks/useRegrasPontoPedido";
import { DadosRegraSchema, type RegraPontoPedido } from "../../services/regraPontoPedidoService";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  produto: { id: string; sku: string | null; nome: string | null } | null;
  regra: RegraPontoPedido | null;
  /** Valores do cálculo atual, usados quando ainda não existe regra. */
  padrao: { ponto_pedido: number; estoque_seguranca: number; quantidade_sugerida: number };
}

function numeroOuNulo(valor: string): number | null {
  const limpo = valor.trim();
  if (limpo === "") return null;
  const n = Number(limpo);
  return Number.isFinite(n) ? n : null;
}

/**
 * Regra de reposição por produto. Sem ela a edge `reorder-check` calcula ponto e
 * quantidade pela fórmula; com ela o operador decide lead time, quantidade e fornecedor.
 */
export function RegraPontoPedidoDialog({ open, onOpenChange, produto, regra, padrao }: Props) {
  const { t } = useTranslation();
  const { salvar, remover } = useRegrasPontoPedido();

  const [ponto, setPonto] = useState(String(padrao.ponto_pedido));
  const [minimo, setMinimo] = useState(String(padrao.estoque_seguranca));
  const [leadTime, setLeadTime] = useState(
    regra?.lead_time_dias != null ? String(regra.lead_time_dias) : ""
  );
  const [quantidade, setQuantidade] = useState(
    regra?.quantidade_pedido_sugerida != null
      ? String(regra.quantidade_pedido_sugerida)
      : String(padrao.quantidade_sugerida)
  );
  const [fornecedor, setFornecedor] = useState(regra?.fornecedor_preferencial ?? "");
  const [ativo, setAtivo] = useState(regra ? regra.ativo : true);
  const [invalido, setInvalido] = useState<string | null>(null);

  // Reabrir o diálogo em outro produto precisa recarregar os campos.
  useEffect(() => {
    if (!open) return;
    setPonto(String(regra?.ponto_pedido ?? padrao.ponto_pedido));
    setMinimo(String(regra?.estoque_minimo ?? padrao.estoque_seguranca));
    setLeadTime(regra?.lead_time_dias != null ? String(regra.lead_time_dias) : "");
    setQuantidade(
      regra?.quantidade_pedido_sugerida != null
        ? String(regra.quantidade_pedido_sugerida)
        : String(padrao.quantidade_sugerida)
    );
    setFornecedor(regra?.fornecedor_preferencial ?? "");
    setAtivo(regra ? regra.ativo : true);
    setInvalido(null);
  }, [open, regra, padrao.ponto_pedido, padrao.estoque_seguranca, padrao.quantidade_sugerida]);

  const aoEnviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!produto) return;
    const parsed = DadosRegraSchema.safeParse({
      produto_id: produto.id,
      ativo,
      ponto_pedido: numeroOuNulo(ponto) ?? 0,
      estoque_minimo: numeroOuNulo(minimo) ?? 0,
      estoque_maximo: regra?.estoque_maximo ?? null,
      lead_time_dias: numeroOuNulo(leadTime),
      quantidade_pedido_sugerida: numeroOuNulo(quantidade),
      fornecedor_preferencial: fornecedor.trim() || null,
    });
    if (!parsed.success) {
      setInvalido(t("estoqueSeguranca.regraInvalida"));
      return;
    }
    setInvalido(null);
    try {
      await salvar.mutateAsync(parsed.data);
      toast.success(t("estoqueSeguranca.regraSalva"));
      onOpenChange(false);
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : String(erro));
    }
  };

  const aoRemover = async () => {
    if (!produto) return;
    try {
      await remover.mutateAsync(produto.id);
      toast.success(t("estoqueSeguranca.regraRemovida"));
      onOpenChange(false);
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : String(erro));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t("estoqueSeguranca.regraTitulo", { produto: produto?.nome ?? produto?.sku ?? "" })}
          </DialogTitle>
          <DialogDescription>{t("estoqueSeguranca.regraDescricao")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={aoEnviar} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="regra-ponto">{t("estoqueSeguranca.campoPonto")}</Label>
              <Input
                id="regra-ponto"
                type="number"
                inputMode="numeric"
                min={0}
                value={ponto}
                onChange={(e) => setPonto(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="regra-minimo">{t("estoqueSeguranca.campoMinimo")}</Label>
              <Input
                id="regra-minimo"
                type="number"
                inputMode="numeric"
                min={0}
                value={minimo}
                onChange={(e) => setMinimo(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="regra-lead">{t("estoqueSeguranca.campoLead")}</Label>
              <Input
                id="regra-lead"
                type="number"
                inputMode="numeric"
                min={0}
                max={365}
                value={leadTime}
                onChange={(e) => setLeadTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="regra-quantidade">{t("estoqueSeguranca.campoQtd")}</Label>
              <Input
                id="regra-quantidade"
                type="number"
                inputMode="numeric"
                min={0}
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="regra-fornecedor">{t("estoqueSeguranca.campoFornecedor")}</Label>
            <Input
              id="regra-fornecedor"
              value={fornecedor}
              placeholder={t("estoqueSeguranca.fornecedorPlaceholder")}
              onChange={(e) => setFornecedor(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label htmlFor="regra-ativa">{t("estoqueSeguranca.campoAtivo")}</Label>
              <p className="text-sm text-muted-foreground">
                {t("estoqueSeguranca.campoAtivoAjuda")}
              </p>
            </div>
            <Switch id="regra-ativa" checked={ativo} onCheckedChange={setAtivo} />
          </div>
          {invalido && (
            <p role="alert" className="text-sm text-destructive">
              {invalido}
            </p>
          )}
          <DialogFooter className="gap-2 sm:justify-between">
            {regra ? (
              <Button
                type="button"
                variant="outline"
                onClick={aoRemover}
                disabled={remover.isPending}
              >
                <Trash2 className="mr-1 h-4 w-4" />
                {t("estoqueSeguranca.removerRegra")}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={salvar.isPending}>
                {t("common.save")}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
