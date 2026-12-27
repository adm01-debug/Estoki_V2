import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PackageCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CampoUnicoDialog } from "@/components/common/CampoUnicoDialog";
import { Button } from "@/components/ui/button";
import { useRegistrarChegada } from "../hooks/useRegistrarChegada";
import {
  chegadaAtrasada,
  contagemNaoLancada,
  notaPendente,
  podeRegistrarChegada,
  posicaoLida,
  type LoteDeChegada,
} from "../utils/chegada";

import { RegistrarChegadaDialog } from "./RegistrarChegadaDialog";

interface Props {
  lote: LoteDeChegada;
  /** Qualquer papel do armazém registra a chegada. */
  podeReceber: boolean;
  /** Supervisor ou administrador. */
  podeDecidir: boolean;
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
    contagemNaoLancada(lote);
  return temPendencia ? <Pendencias {...props} /> : null;
}

function Pendencias({ lote, podeReceber, podeDecidir }: Props) {
  const { t } = useTranslation();
  const { informarNota, lancarNoEstoque } = useRegistrarChegada();
  const [janela, setJanela] = useState<"chegada" | "nota" | "lancar" | null>(null);
  const fechar = () => setJanela(null);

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
      {chegadaAtrasada(lote) && <Badge variant="destructive">{t("chegada.badgeAtrasado")}</Badge>}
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
    </div>
  );
}
