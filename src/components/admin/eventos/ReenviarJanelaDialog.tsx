import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import type { Destino } from "@/hooks/useMalhaEventos";

interface Props {
  destinos: Destino[];
  enviando: boolean;
  onConfirmar: (p: { destino: string; de: string; ate: string }) => void;
}

/**
 * Reenvio por janela (`eventos_reenviar_janela`): devolve para a fila o que já estava
 * `entregue` num intervalo. Usado quando o destino restaurou backup e perdeu eventos;
 * a inbox de lá deduplica por `evento_id`, então não duplica nada.
 */
export function ReenviarJanelaDialog({ destinos, enviando, onConfirmar }: Props) {
  const { t } = useTranslation();
  const [aberto, setAberto] = useState(false);
  const [destino, setDestino] = useState("");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");

  const valido = destino !== "" && de !== "" && ate !== "" && new Date(de) <= new Date(ate);

  const confirmar = () => {
    onConfirmar({
      destino,
      de: new Date(de).toISOString(),
      ate: new Date(ate).toISOString(),
    });
    setAberto(false);
  };

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={destinos.length === 0}>
          {t("malhaEventos.acoes.reenviarJanela")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("malhaEventos.janela.titulo")}</DialogTitle>
          <DialogDescription>{t("malhaEventos.janela.descricao")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="destino-janela">{t("malhaEventos.colunas.destino")}</Label>
            <Select value={destino} onValueChange={setDestino}>
              <SelectTrigger id="destino-janela">
                <SelectValue placeholder={t("malhaEventos.janela.escolhaDestino")} />
              </SelectTrigger>
              <SelectContent>
                {destinos.map((d) => (
                  <SelectItem key={d.nome} value={d.nome}>
                    {d.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="janela-de">{t("malhaEventos.janela.de")}</Label>
              <Input
                id="janela-de"
                type="datetime-local"
                value={de}
                onChange={(e) => setDe(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="janela-ate">{t("malhaEventos.janela.ate")}</Label>
              <Input
                id="janela-ate"
                type="datetime-local"
                value={ate}
                onChange={(e) => setAte(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setAberto(false)}>
            {t("common.cancel")}
          </Button>
          <Button disabled={!valido || enviando} onClick={confirmar}>
            {t("malhaEventos.janela.confirmar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
