import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Gift, Loader2, Printer, Tag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { presenteService, type PresenteDoPedido } from "@/services/presenteService";
import { mensagemDeErro } from "@/lib/erroPermissao";

/**
 * E665 na tela do pedido: mostra o presente reservado, permite separar com etiqueta e confirmar a
 * saida com foto. Quem pode o que e decidido no banco (`pode_movimentar_estoque`); aqui os botoes
 * seguem o mesmo papel para nao oferecer acao que sera recusada.
 */
const ETIQUETA: Record<
  PresenteDoPedido["status"],
  { texto: string; variante: "secondary" | "outline" | "default" | "destructive" }
> = {
  reservado: { texto: "Reservado", variante: "secondary" },
  separado: { texto: "Separado no CD", variante: "outline" },
  enviado: { texto: "Saiu com o pedido", variante: "default" },
  cancelado: { texto: "Cancelado", variante: "destructive" },
};

interface Props {
  orderId: string;
  podeMovimentar: boolean;
}

const moeda = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);

export function PresenteDoPedidoCard({ orderId, podeMovimentar }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [fotoUrl, setFotoUrl] = useState("");
  // O pedido nao guarda preco por item, entao a faixa vem do valor de negocio informado aqui.
  // O banco trava esse valor na reserva; depois disso o campo some e o valor nao muda mais.
  const [valorReais, setValorReais] = useState("");
  const valorCentavos = Math.round((Number(valorReais.replace(",", ".")) || 0) * 100);

  const presenteQuery = useQuery({
    queryKey: ["presente-do-pedido", orderId],
    queryFn: () => presenteService.getDoPedido(orderId),
  });

  const recarregar = () => {
    void queryClient.invalidateQueries({ queryKey: ["presente-do-pedido", orderId] });
  };
  // 42501 (RLS) vira frase util; o resto mostra a mensagem do proprio banco, que ja e em portugues.
  const aoFalhar = (acao: string) => (erro: unknown) => {
    toast.error(mensagemDeErro(erro, acao) || `${acao} o presente`);
  };

  const reservar = useMutation({
    mutationFn: () => presenteService.reservar(orderId, valorCentavos),
    onSuccess: () => {
      toast.success("Presente reservado para este pedido.");
      recarregar();
    },
    onError: aoFalhar("reservar"),
  });

  const separar = useMutation({
    mutationFn: (id: string) => presenteService.separar(id, { etiquetaImpressa: true }),
    onSuccess: () => {
      toast.success("Presente separado e etiqueta registrada.");
      recarregar();
    },
    onError: aoFalhar("separar"),
  });

  const confirmarSaida = useMutation({
    mutationFn: (id: string) => presenteService.confirmarSaida(id, fotoUrl.trim()),
    onSuccess: () => {
      toast.success("Saida confirmada: o saldo do presente foi baixado.");
      setFotoUrl("");
      recarregar();
    },
    onError: aoFalhar("confirmar a saida do"),
  });

  const presente = presenteQuery.data ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Gift className="h-4 w-4 text-muted-foreground" />
          Presente do comprador
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {presenteQuery.isLoading && (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Carregando presente...
          </p>
        )}

        {!presenteQuery.isLoading && !presente && (
          <>
            <p className="text-muted-foreground">
              Este pedido ainda nao tem presente. O sistema escolhe pela faixa do valor do pedido,
              sem repetir o que o comprador ja recebeu. O valor vai uma vez so: fica gravado na
              reserva e nao muda depois.
            </p>
            <div className="space-y-2">
              <Label htmlFor="valor-presente">{t("presentes.valorDoPedido")}</Label>
              <Input
                id="valor-presente"
                inputMode="decimal"
                placeholder="0,00"
                value={valorReais}
                onChange={(e) => setValorReais(e.target.value)}
              />
            </div>
            <Button
              size="sm"
              disabled={!podeMovimentar || reservar.isPending || valorCentavos <= 0}
              onClick={() => reservar.mutate()}
            >
              {reservar.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reservar presente
            </Button>
            {!podeMovimentar && (
              <p className="text-xs text-muted-foreground">
                Somente quem movimenta estoque pode reservar o presente.
              </p>
            )}
          </>
        )}

        {presente && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={ETIQUETA[presente.status].variante}>
                {ETIQUETA[presente.status].texto}
              </Badge>
              <span className="text-muted-foreground">
                Produto {presente.produto_id.slice(0, 8)} · pedido{" "}
                {moeda(presente.valor_pedido_centavos)}
              </span>
            </div>

            {presente.etiqueta_impressa_em && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Tag className="h-4 w-4" /> Etiqueta registrada em{" "}
                {new Date(presente.etiqueta_impressa_em).toLocaleString("pt-BR")}
              </p>
            )}

            {presente.status === "reservado" && podeMovimentar && (
              <Button
                size="sm"
                variant="outline"
                disabled={separar.isPending}
                onClick={() => separar.mutate(presente.id)}
              >
                {separar.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Printer className="mr-2 h-4 w-4" />
                )}
                Separar e imprimir etiqueta
              </Button>
            )}

            {(presente.status === "reservado" || presente.status === "separado") &&
              podeMovimentar && (
                <div className="space-y-2">
                  <Label htmlFor="foto-presente">{t("presentes.fotoDaSaida")}</Label>
                  <Input
                    id="foto-presente"
                    placeholder={t("presentes.fotoDaSaidaAjuda")}
                    value={fotoUrl}
                    onChange={(e) => setFotoUrl(e.target.value)}
                  />
                  <Button
                    size="sm"
                    disabled={confirmarSaida.isPending || fotoUrl.trim().length === 0}
                    onClick={() => confirmarSaida.mutate(presente.id)}
                  >
                    {confirmarSaida.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirmar saida
                  </Button>
                </div>
              )}

            {presente.status === "enviado" && (
              <p className="text-muted-foreground">
                Saiu em{" "}
                {presente.saida_confirmada_em
                  ? new Date(presente.saida_confirmada_em).toLocaleString("pt-BR")
                  : "data nao registrada"}
                {presente.foto_saida_url && (
                  <>
                    {" · "}
                    <a
                      className="underline"
                      href={presente.foto_saida_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      ver foto
                    </a>
                  </>
                )}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
