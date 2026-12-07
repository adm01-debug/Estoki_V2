import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ClipboardList, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mensagemParaUsuario } from "@/lib/edge/invoke";
import {
  ESTRATEGIAS_SEPARACAO,
  itensParaSeparar,
  type EstrategiaSeparacao,
} from "@/services/pickingPedidoService";
import { useGerarListaSeparacao } from "../hooks/useGerarListaSeparacao";
import { ResultadoListaSeparacao } from "./ResultadoListaSeparacao";

interface ItemPedidoLista {
  quantidade: number;
  quantidade_atendida: number | null;
  produto_id?: string | null;
  produto: { nome: string } | null;
}

interface Props {
  pedidoId: string;
  codigo: string;
  itens: ItemPedidoLista[];
}

export function GerarListaSeparacaoDialog({ pedidoId, codigo, itens }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [estrategia, setEstrategia] = useState<EstrategiaSeparacao>("FIFO");
  const gerar = useGerarListaSeparacao(pedidoId);

  const paraSeparar = itensParaSeparar(itens);
  const unidades = paraSeparar.reduce((soma, item) => soma + item.quantity, 0);
  const nomes = new Map(itens.map((i) => [i.produto_id ?? "", i.produto?.nome ?? ""]));
  const nomeProduto = (id: string) => nomes.get(id) || id;

  const aoMudarAberto = (aberto: boolean) => {
    setOpen(aberto);
    if (!aberto) gerar.reset();
  };

  return (
    <Dialog open={open} onOpenChange={aoMudarAberto}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <ClipboardList className="h-4 w-4" />
          {t("fluxo.listaSeparacao.botao")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("fluxo.listaSeparacao.titulo")}</DialogTitle>
          <DialogDescription>{t("fluxo.listaSeparacao.descricao", { codigo })}</DialogDescription>
        </DialogHeader>

        {gerar.data ? (
          <ResultadoListaSeparacao resultado={gerar.data} nomeProduto={nomeProduto} />
        ) : paraSeparar.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("fluxo.listaSeparacao.semItens")}</p>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="estrategia-separacao">{t("fluxo.listaSeparacao.estrategia")}</Label>
              <Select
                value={estrategia}
                onValueChange={(v) => setEstrategia(v as EstrategiaSeparacao)}
              >
                <SelectTrigger id="estrategia-separacao">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESTRATEGIAS_SEPARACAO.map((e) => (
                    <SelectItem key={e} value={e}>
                      {t(`fluxo.listaSeparacao.estrategias.${e}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("fluxo.listaSeparacao.resumo", { produtos: paraSeparar.length, unidades })}
            </p>
            {gerar.isError && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>
                  {t("fluxo.listaSeparacao.erro", { mensagem: mensagemParaUsuario(gerar.error) })}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => aoMudarAberto(false)}>
            {t("fluxo.listaSeparacao.fechar")}
          </Button>
          {!gerar.data && paraSeparar.length > 0 && (
            <Button
              disabled={gerar.isPending}
              onClick={() => gerar.mutate({ items: paraSeparar, strategy: estrategia })}
            >
              {gerar.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {gerar.isPending
                ? t("fluxo.listaSeparacao.gerando")
                : t("fluxo.listaSeparacao.gerar")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
