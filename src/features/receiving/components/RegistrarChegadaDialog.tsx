import { useState } from "react";
import { useTranslation } from "react-i18next";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NotaJaTemLote, useRegistrarChegada } from "../hooks/useRegistrarChegada";
import { dadoComoNaoEntregue, quantidadeEsperada, type LoteDeChegada } from "../utils/chegada";
import { CompararNotas } from "./CompararNotas";

interface Props {
  lote: LoteDeChegada;
  /** Supervisor ou administrador: recebe sem nota e declara que o material não vem. */
  podeDecidir: boolean;
  onFechar: () => void;
}

const inteiro = (texto: string): number | null =>
  /^\d{1,7}$/.test(texto.trim()) ? Number(texto) : null;

export function RegistrarChegadaDialog({ lote, podeDecidir, onFechar }: Props) {
  const { t } = useTranslation();
  const { registrar } = useRegistrarChegada();
  const pedida = quantidadeEsperada(lote);
  // Quem ja foi dado como nao entregue so volta aqui porque chegou.
  const podeDesistir = podeDecidir && !dadoComoNaoEntregue(lote);

  const [naoVem, setNaoVem] = useState(false);
  const [quantidade, setQuantidade] = useState(pedida ? String(pedida) : "");
  const [volumes, setVolumes] = useState("");
  const [nota, setNota] = useState(lote.nf_entrada ?? "");
  const [semNota, setSemNota] = useState(false);
  const [avaria, setAvaria] = useState(false);
  const [restoVem, setRestoVem] = useState<boolean | null>(null);
  const [observacao, setObservacao] = useState("");

  const qtd = inteiro(quantidade);
  const vols = inteiro(volumes);
  const falta = qtd !== null && qtd > 0 ? Math.max(0, pedida - qtd) : 0;
  const pedeMotivo = naoVem || semNota || avaria;
  const completo = naoVem
    ? !!observacao.trim()
    : !!qtd &&
      !!vols &&
      (semNota || !!nota.trim()) &&
      (falta === 0 || restoVem !== null) &&
      (!pedeMotivo || !!observacao.trim());

  const notaEnviada = naoVem || semNota ? "" : nota;
  // Mudou o número depois da pergunta: a resposta seria sobre outra nota. Pergunta de novo.
  const repetida =
    registrar.error instanceof NotaJaTemLote && registrar.variables?.nota === notaEnviada
      ? registrar.error.repetida
      : null;

  const enviar = (mesmaMercadoria?: boolean) =>
    registrar.mutate(
      {
        loteId: lote.id,
        quantidade: naoVem ? 0 : (qtd ?? 0),
        volumes: naoVem ? null : vols,
        nota: notaEnviada,
        restoVem: naoVem ? false : falta > 0 ? restoVem : null,
        observacao,
        avaria: !naoVem && avaria,
        mesmaMercadoria,
      },
      { onSuccess: onFechar }
    );

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(naoVem ? "chegada.naoVem" : "chegada.titulo")}</DialogTitle>
          <DialogDescription>
            {t(naoVem ? "chegada.naoVemDescricao" : "chegada.descricao", {
              lote: lote.numero_lote,
              pedida,
            })}
          </DialogDescription>
        </DialogHeader>

        <form
          id="form-chegada"
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (completo) enviar();
          }}
        >
          {!naoVem && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="chegada-quantidade">{t("chegada.quantidade")}</Label>
                  <Input
                    id="chegada-quantidade"
                    inputMode="numeric"
                    value={quantidade}
                    onChange={(e) => setQuantidade(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="chegada-volumes">{t("chegada.volumes")}</Label>
                  <Input
                    id="chegada-volumes"
                    inputMode="numeric"
                    autoFocus
                    value={volumes}
                    onChange={(e) => setVolumes(e.target.value)}
                  />
                </div>
              </div>

              {falta > 0 && (
                <div
                  role="group"
                  aria-labelledby="chegada-resto"
                  className="space-y-2 rounded-lg border border-warning/40 bg-warning/10 p-3"
                >
                  <p id="chegada-resto" className="text-sm font-medium">
                    {t("chegada.restoVem", { falta })}
                  </p>
                  <div className="flex gap-2">
                    {([true, false] as const).map((vem) => (
                      <Button
                        key={String(vem)}
                        type="button"
                        size="sm"
                        variant={restoVem === vem ? "default" : "outline"}
                        aria-pressed={restoVem === vem}
                        onClick={() => setRestoVem(vem)}
                      >
                        {t(vem ? "chegada.sim" : "chegada.nao")}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="chegada-nota">{t("chegada.nota")}</Label>
                <Input
                  id="chegada-nota"
                  value={semNota ? "" : nota}
                  disabled={semNota}
                  onChange={(e) => setNota(e.target.value)}
                />
                {!podeDecidir && !nota.trim() && (
                  <p className="text-xs text-muted-foreground">{t("chegada.semNotaSupervisor")}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-4">
                {podeDecidir && (
                  <Label className="flex items-center gap-2 font-normal">
                    <Checkbox checked={semNota} onCheckedChange={(v) => setSemNota(v === true)} />
                    {t("chegada.semNota")}
                  </Label>
                )}
                <Label className="flex items-center gap-2 font-normal">
                  <Checkbox checked={avaria} onCheckedChange={(v) => setAvaria(v === true)} />
                  {t("chegada.avaria")}
                </Label>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="chegada-observacao">
              {t(pedeMotivo ? "chegada.observacaoMotivo" : "chegada.observacao")}
            </Label>
            <Textarea
              id="chegada-observacao"
              rows={2}
              maxLength={500}
              required={pedeMotivo}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </div>
        </form>

        {repetida && !naoVem && (
          <CompararNotas
            repetida={repetida}
            compra={{
              lote: lote.numero_lote,
              fornecedor: lote.fornecedor,
              nota: notaEnviada,
              quantidade: qtd,
            }}
            podeResponder={podeDecidir && completo}
            enviando={registrar.isPending}
            onResponder={enviar}
          />
        )}

        <DialogFooter className="gap-2 sm:justify-between">
          {podeDesistir ? (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive"
              onClick={() => setNaoVem((v) => !v)}
            >
              {t(naoVem ? "chegada.voltar" : "chegada.naoVem")}
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={onFechar}>
              {t("chegada.cancelar")}
            </Button>
          )}
          <Button
            type="submit"
            form="form-chegada"
            variant={naoVem ? "destructive" : "default"}
            disabled={!completo || registrar.isPending}
          >
            {t(naoVem ? "chegada.confirmarNaoVem" : "chegada.confirmar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
