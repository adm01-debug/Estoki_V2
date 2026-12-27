// E-134: "Nova Triagem" criava um evento sem lote — o laudo saia sem origem e a conferencia
// de volumes caia num fallback inventado. Aqui o operador escolhe o lote que chegou, informa
// quanto recebeu e a fila.
import { useEffect, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";
import { useLotesParaTriagem } from "../hooks/useLotesParaTriagem";

export type FilaTriagem = "programada" | "urgente" | "diaria" | "evento";

const FILAS: { valor: FilaTriagem; rotulo: string }[] = [
  { valor: "programada", rotulo: "Programada" },
  { valor: "urgente", rotulo: "Urgente" },
  { valor: "diaria", rotulo: "Diária" },
  { valor: "evento", rotulo: "Evento" },
];

interface IniciarTriagemDialogProps {
  aberto: boolean;
  onFechar: () => void;
  salvando?: boolean;
  onConfirmar: (dados: {
    lote_id: string;
    quantidade_recebida: number | null;
    fila: FilaTriagem;
  }) => void;
}

export function IniciarTriagemDialog({
  aberto,
  onFechar,
  salvando = false,
  onConfirmar,
}: IniciarTriagemDialogProps) {
  const { t } = useTranslation();
  const { data: lotes, isLoading, error } = useLotesParaTriagem(aberto);
  const [loteId, setLoteId] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [fila, setFila] = useState<FilaTriagem>("programada");

  useEffect(() => {
    if (aberto) return;
    setLoteId("");
    setQuantidade("");
    setFila("programada");
  }, [aberto]);

  const lote = lotes?.find((candidato) => candidato.id === loteId) ?? null;

  // A quantidade recebida e um dado real do lote; o campo so acompanha o lote escolhido e
  // continua editavel porque a contagem fisica pode divergir do saldo.
  useEffect(() => {
    // Saldo zero = ainda sem conferencia: parte da quantidade pedida, nao de zero.
    setQuantidade(lote ? String(lote.quantidade_atual || lote.quantidade_pedida || 0) : "");
  }, [lote]);

  const quantidadeNumero = quantidade.trim() === "" ? null : Number(quantidade);
  const quantidadeValida = quantidadeNumero === null || quantidadeNumero >= 0;
  const podeConfirmar = Boolean(loteId) && quantidadeValida && !salvando;

  return (
    <Dialog open={aberto} onOpenChange={(novo) => !novo && onFechar()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("triagemInicio.titulo")}</DialogTitle>
          <DialogDescription>
            Toda triagem precisa estar ligada ao lote que chegou — é o que dá origem ao laudo e ao
            saldo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="triagem-lote">{t("triagemInicio.lote")}</Label>
            <Select value={loteId} onValueChange={setLoteId}>
              <SelectTrigger id="triagem-lote" className="mt-1">
                <SelectValue placeholder={t("triagemInicio.escolherLote")} />
              </SelectTrigger>
              <SelectContent>
                {(lotes ?? []).map((candidato) => (
                  <SelectItem key={candidato.id} value={candidato.id}>
                    {candidato.numero_lote}
                    {candidato.produto?.nome ? ` — ${candidato.produto.nome}` : ""}
                    {` (${candidato.quantidade_atual} un., ${candidato.status})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isLoading && (
              <p className="mt-1 text-xs text-muted-foreground">
                {t("triagemInicio.carregandoLotes")}
              </p>
            )}
            {error && (
              <p className="mt-1 text-xs text-destructive">
                Não foi possível carregar os lotes: {(error as Error).message}
              </p>
            )}
            {!isLoading && !error && (lotes ?? []).length === 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Nenhum lote recebido aguardando triagem. Conclua a conferência de recebimento
                primeiro.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="triagem-quantidade">{t("triagemInicio.quantidadeRecebida")}</Label>
              <Input
                id="triagem-quantidade"
                type="number"
                min={0}
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                className="mt-1"
              />
              {!quantidadeValida && (
                <p className="mt-1 text-xs text-destructive">
                  {t("triagemInicio.quantidadeNegativa")}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="triagem-fila">Fila</Label>
              <Select value={fila} onValueChange={(valor) => setFila(valor as FilaTriagem)}>
                <SelectTrigger id="triagem-fila" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FILAS.map((opcao) => (
                    <SelectItem key={opcao.valor} value={opcao.valor}>
                      {opcao.rotulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onFechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button
            onClick={() =>
              onConfirmar({ lote_id: loteId, quantidade_recebida: quantidadeNumero, fila })
            }
            disabled={!podeConfirmar}
          >
            {salvando ? "Iniciando…" : "Iniciar triagem"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
