import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Loader2, Route } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { rotaColetaService, type ResultadoRota } from "../services/rotaColetaService";
import { RotaColetaResultado } from "./RotaColetaResultado";

export interface PedidoParaRota {
  id: string;
  codigo: string;
  cliente_nome: string;
}

interface Props {
  aberto: boolean;
  pedidos: PedidoParaRota[];
  onFechar: () => void;
}

export function RotaColetaDialog({ aberto, pedidos, onFechar }: Props) {
  const { t } = useTranslation();
  const [escolhidos, setEscolhidos] = useState<string[]>([]);
  const [resultado, setResultado] = useState<ResultadoRota | null>(null);

  const calcular = useMutation({
    mutationFn: () => rotaColetaService.otimizar(escolhidos),
    onSuccess: setResultado,
    onError: (e: Error) => toast.error(t("fluxo.picking.rota.erro", { mensagem: e.message })),
  });

  const alternar = (id: string) => {
    setResultado(null);
    setEscolhidos((atual) =>
      atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id].slice(0, 100)
    );
  };
  const fechar = () => {
    setResultado(null);
    setEscolhidos([]);
    onFechar();
  };
  const codigoPorPedido = Object.fromEntries(pedidos.map((p) => [p.id, p.codigo]));

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && fechar()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Route className="h-5 w-5" /> {t("fluxo.picking.rota.titulo")}
          </DialogTitle>
          <DialogDescription>{t("fluxo.picking.rota.descricao")}</DialogDescription>
        </DialogHeader>
        {pedidos.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("fluxo.picking.rota.vazio")}</p>
        ) : (
          <ul className="max-h-48 space-y-1 overflow-auto">
            {pedidos.map((p) => (
              <li key={p.id} className="flex items-center gap-2 text-sm">
                <Checkbox
                  id={`rota-${p.id}`}
                  checked={escolhidos.includes(p.id)}
                  onCheckedChange={() => alternar(p.id)}
                />
                <label htmlFor={`rota-${p.id}`}>
                  {p.codigo} · {p.cliente_nome}
                </label>
              </li>
            ))}
          </ul>
        )}
        {resultado && (
          <RotaColetaResultado resultado={resultado} codigoPorPedido={codigoPorPedido} />
        )}
        <DialogFooter>
          <Button variant="outline" onClick={fechar}>
            {t("fluxo.picking.rota.fechar")}
          </Button>
          <Button
            onClick={() => calcular.mutate()}
            disabled={escolhidos.length === 0 || calcular.isPending}
          >
            {calcular.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("fluxo.picking.rota.calcular", { n: escolhidos.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
