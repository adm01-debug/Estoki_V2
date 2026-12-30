import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarClock, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/EmptyState";
import { quantidadeEsperada } from "../utils/chegada";
import { chegadasPrevistas, type LotePrevisto } from "../utils/chegadasPrevistas";
import { AcoesDaChegada } from "./AcoesDaChegada";
import { MudarPrevisaoDialog } from "./MudarPrevisaoDialog";
import { ComprasSemLote } from "./ComprasSemLote";

interface Props {
  lotes: LotePrevisto[];
  papel: string | null | undefined;
}

/** O que a doca espera, por prazo. A data vem de Compras: aqui ninguém a muda. */
export function OQueVaiChegar({ lotes, papel }: Props) {
  const { t } = useTranslation();
  const { grupos, semCompra } = useMemo(() => chegadasPrevistas(lotes), [lotes]);
  const podeDecidir = papel === "admin" || papel === "supervisor";
  const [mudandoData, setMudandoData] = useState<LotePrevisto | null>(null);

  const linha = (lote: LotePrevisto, semAtraso = false) => (
    <li key={lote.id} className="rounded-2xl border border-border/50 bg-card p-4 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold">{lote.produto?.nome ?? lote.numero_lote}</p>
          <p className="text-xs text-muted-foreground">
            {[
              lote.produto?.sku,
              lote.fornecedor,
              lote.pedido_compra && t("vaiChegar.compra", { numero: lote.pedido_compra }),
              lote.produto && lote.numero_lote,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">
            {t("vaiChegar.pecas", { count: quantidadeEsperada(lote) })}
          </p>
          <p className="text-xs text-muted-foreground">
            {/* Data pura: sem a hora, o fuso mostraria o dia anterior. */}
            {lote.previsao_chegada
              ? new Date(`${lote.previsao_chegada}T00:00`).toLocaleDateString("pt-BR")
              : t("vaiChegar.grupo.semPrevisao")}
          </p>
          {podeDecidir && (
            <Button
              size="sm"
              variant="ghost"
              className="mt-1 h-7 text-xs"
              onClick={() => setMudandoData(lote)}
            >
              <CalendarClock aria-hidden="true" className="mr-1 h-3.5 w-3.5" />
              {t("vaiChegar.mudarPrevisao")}
            </Button>
          )}
        </div>
      </div>
      <AcoesDaChegada
        lote={lote}
        podeReceber={!!papel}
        podeDecidir={podeDecidir}
        podeReabrir={papel === "admin"}
        semAtraso={semAtraso}
      />
    </li>
  );

  return (
    <div className="space-y-6">
      <ComprasSemLote podeVer={podeDecidir} podeTentar={papel === "admin"} />

      {grupos.length === 0 && (
        <EmptyState
          title={t("vaiChegar.vazio")}
          description={t("vaiChegar.vazioDescricao")}
          icon={Truck}
          variant="compact"
          className="rounded-3xl border border-dashed border-border/50 bg-card/30 py-20"
        />
      )}

      {grupos.map(({ grupo, lotes: doGrupo, pecas }) => (
        <section key={grupo} aria-label={t(`vaiChegar.grupo.${grupo}`)} className="space-y-3">
          <h3 className="flex items-center gap-2 font-semibold">
            {t(`vaiChegar.grupo.${grupo}`)}
            <Badge variant={grupo === "atrasadas" ? "destructive" : "secondary"}>
              {doGrupo.length}
            </Badge>
            <span className="text-sm font-normal text-muted-foreground">
              {t("vaiChegar.pecas", { count: pecas })}
            </span>
          </h3>
          <ul className="grid gap-3">{doGrupo.map((lote) => linha(lote))}</ul>
        </section>
      ))}

      {semCompra.length > 0 && (
        <details className="rounded-2xl border border-border/50 bg-muted/20 p-4">
          <summary className="cursor-pointer text-sm font-medium">
            {t("vaiChegar.semCompra", { count: semCompra.length })}
          </summary>
          <p className="mt-2 text-sm text-muted-foreground">{t("vaiChegar.semCompraDescricao")}</p>
          <ul className="mt-3 grid gap-3">{semCompra.map((lote) => linha(lote, true))}</ul>
        </details>
      )}

      {mudandoData && (
        <MudarPrevisaoDialog
          loteId={mudandoData.id}
          numeroLote={mudandoData.numero_lote}
          previsaoAtual={mudandoData.previsao_chegada ?? null}
          onFechar={() => setMudandoData(null)}
        />
      )}
    </div>
  );
}
