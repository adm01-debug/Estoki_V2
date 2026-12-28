import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PackageCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CampoUnicoDialog } from "@/components/common/CampoUnicoDialog";
import { Button } from "@/components/ui/button";
import { NotaJaTemLote, useRegistrarChegada } from "../hooks/useRegistrarChegada";
import {
  chegadaAtrasada,
  contagemNaoLancada,
  notaPendente,
  podeReabrirNota,
  podeRegistrarChegada,
  posicaoLida,
  type LoteDeChegada,
} from "../utils/chegada";

import { CompararNotas } from "./CompararNotas";
import { RegistrarChegadaDialog } from "./RegistrarChegadaDialog";

interface Props {
  lote: LoteDeChegada;
  /** Qualquer papel do armazém registra a chegada. */
  podeReceber: boolean;
  /** Supervisor ou administrador. */
  podeDecidir: boolean;
  /** Só administrador. */
  podeReabrir: boolean;
  /** Lote sem compra ligada: espera sem cobrar atraso. */
  semAtraso?: boolean;
}

/**
 * Crachás e botões do que falta no recebimento do lote: chegada, nota e lançamento no estoque.
 * A maior parte da lista não tem pendência: nesses, nada é montado.
 */
export function AcoesDaChegada(props: Props) {
  const { lote } = props;
  const temPendencia =
    chegadaAtrasada(lote) ||
    podeRegistrarChegada(lote) ||
    notaPendente(lote) ||
    contagemNaoLancada(lote) ||
    (props.podeReabrir && podeReabrirNota(lote));
  return temPendencia ? <Pendencias {...props} /> : null;
}

function Pendencias({ lote, podeReceber, podeDecidir, podeReabrir, semAtraso }: Props) {
  const { t } = useTranslation();
  const { informarNota, lancarNoEstoque, reabrirNota } = useRegistrarChegada();
  const [janela, setJanela] = useState<"chegada" | "nota" | "lancar" | "reabrir" | null>(null);
  const fechar = () => {
    informarNota.reset();
    setJanela(null);
  };
  const repetida = informarNota.error instanceof NotaJaTemLote && informarNota.error.repetida;

  const espera = podeRegistrarChegada(lote);
  const semNota = notaPendente(lote);
  const naoLancada = contagemNaoLancada(lote);

  return (
    // O cartão inteiro abre a ficha do lote: o clique daqui não pode chegar nele.
    <div
      role="presentation"
      className="mt-3 flex flex-wrap items-center gap-2"
      onClick={(e) => e.stopPropagation()}
    >
      {!semAtraso && chegadaAtrasada(lote) && (
        <Badge variant="destructive">{t("chegada.badgeAtrasado")}</Badge>
      )}
      {semNota && <Badge variant="outline">{t("chegada.badgeSemNota")}</Badge>}
      {naoLancada && <Badge variant="destructive">{t("chegada.badgeNaoLancado")}</Badge>}

      {espera && podeReceber && (
        <Button size="sm" onClick={() => setJanela("chegada")}>
          <PackageCheck aria-hidden="true" className="mr-1.5 h-4 w-4" />
          {t("chegada.registrar")}
        </Button>
      )}
      {semNota && podeDecidir && (
        <Button size="sm" variant="outline" onClick={() => setJanela("nota")}>
          {t("chegada.informarNota")}
        </Button>
      )}
      {naoLancada && podeDecidir && (
        <Button size="sm" onClick={() => setJanela("lancar")}>
          {t("chegada.lancar")}
        </Button>
      )}

      {podeReabrir && podeReabrirNota(lote) && (
        <Button size="sm" variant="outline" onClick={() => setJanela("reabrir")}>
          {t("chegada.reabrirNota")}
        </Button>
      )}

      {janela === "chegada" && (
        <RegistrarChegadaDialog lote={lote} podeDecidir={podeDecidir} onFechar={fechar} />
      )}
      {janela === "nota" && (
        <CampoUnicoDialog
          titulo={t("chegada.informarNota")}
          descricao={t("chegada.informarNotaDescricao", { lote: lote.numero_lote })}
          rotulo={t("chegada.nota")}
          acao={t("chegada.salvarNota")}
          enviando={informarNota.isPending}
          extra={(nota) =>
            repetida &&
            informarNota.variables?.nota === nota && (
              <CompararNotas
                repetida={repetida}
                compra={{
                  lote: lote.numero_lote,
                  fornecedor: lote.fornecedor,
                  nota,
                  quantidade: lote.quantidade_inicial,
                }}
                podeResponder={!!nota}
                enviando={informarNota.isPending}
                onResponder={(mesmaMercadoria) =>
                  informarNota.mutate(
                    { loteId: lote.id, nota, mesmaMercadoria },
                    { onSuccess: fechar }
                  )
                }
              />
            )
          }
          onFechar={fechar}
          onConfirmar={(nota) =>
            informarNota.mutate({ loteId: lote.id, nota }, { onSuccess: fechar })
          }
        />
      )}
      {janela === "lancar" && (
        <CampoUnicoDialog
          titulo={t("chegada.lancar")}
          descricao={t("chegada.lancarDescricao", {
            lote: lote.numero_lote,
            quantidade: lote.quantidade_conferida,
          })}
          rotulo={t("chegada.posicao")}
          acao={t("chegada.lancar")}
          valorInicial={posicaoLida(lote)}
          enviando={lancarNoEstoque.isPending}
          onFechar={fechar}
          onConfirmar={(codigo) => lancarNoEstoque.mutate({ lote, codigo }, { onSuccess: fechar })}
        />
      )}
      {janela === "reabrir" && (
        <CampoUnicoDialog
          titulo={t("chegada.reabrirNota")}
          descricao={t("chegada.reabrirDescricao", {
            lote: lote.numero_lote,
            quantidade: lote.nota_abatida,
          })}
          rotulo={t("chegada.observacaoMotivo")}
          acao={t("chegada.reabrirNota")}
          enviando={reabrirNota.isPending}
          onFechar={fechar}
          onConfirmar={(motivo) =>
            reabrirNota.mutate({ loteId: lote.id, motivo }, { onSuccess: fechar })
          }
        />
      )}
    </div>
  );
}
