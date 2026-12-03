import { useTranslation } from "react-i18next";
import { ClipboardCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ResumoRevisaoConferenciaProps {
  quantidadeConferida: number;
  quantidadeEsperada: number;
  pesoConferido: number;
  pesoEsperado?: number | null;
  tipoEmbalagem: string;
  volumesConferidos: number;
  volumesTotal: number;
}

function formatarDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : String(delta);
}

/**
 * Passo de revisao antes do submit (U-139): antes havia aviso de inconsistencia por volume, mas
 * nenhuma recapitulacao de quantidade, peso, embalagem e volumes com o delta contra o esperado —
 * o operador confirmava sem ver o que estava assinando.
 */
export function ResumoRevisaoConferencia({
  quantidadeConferida,
  quantidadeEsperada,
  pesoConferido,
  pesoEsperado,
  tipoEmbalagem,
  volumesConferidos,
  volumesTotal,
}: ResumoRevisaoConferenciaProps) {
  const { t } = useTranslation();
  const deltaQuantidade = quantidadeConferida - quantidadeEsperada;
  const deltaPeso = pesoEsperado != null && pesoEsperado > 0 ? pesoConferido - pesoEsperado : null;
  const deltaVolumes = volumesConferidos - volumesTotal;

  const linhas = [
    {
      id: "quantidade",
      rotulo: t("fluxo.revisao.quantidade"),
      valor: `${quantidadeConferida} / ${quantidadeEsperada}`,
      delta: formatarDelta(deltaQuantidade),
      divergente: deltaQuantidade !== 0,
    },
    {
      id: "peso",
      rotulo: t("fluxo.revisao.peso"),
      valor: `${pesoConferido}`,
      delta: deltaPeso == null ? "—" : formatarDelta(Number(deltaPeso.toFixed(3))),
      divergente: deltaPeso != null && Math.abs(deltaPeso) > 0.001,
    },
    {
      id: "embalagem",
      rotulo: t("fluxo.revisao.embalagem"),
      valor: tipoEmbalagem,
      delta: "—",
      divergente: false,
    },
    {
      id: "volumes",
      rotulo: t("fluxo.revisao.volumes"),
      valor: `${volumesConferidos} / ${volumesTotal}`,
      delta: formatarDelta(deltaVolumes),
      divergente: deltaVolumes !== 0,
    },
  ];

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
          {t("fluxo.revisao.titulo")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <table className="w-full text-sm">
          <caption className="sr-only">{t("fluxo.revisao.legenda")}</caption>
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th scope="col" className="py-1 text-left font-medium">
                {t("fluxo.revisao.campo")}
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                {t("fluxo.revisao.conferido")}
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                {t("fluxo.revisao.delta")}
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((linha) => (
              <tr key={linha.id} className="border-t border-border/40">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {linha.rotulo}
                </th>
                <td className="py-1.5 text-right font-medium">{linha.valor}</td>
                <td
                  className={cn(
                    "py-1.5 text-right font-mono",
                    linha.divergente ? "font-bold text-destructive" : "text-muted-foreground"
                  )}
                >
                  {linha.delta}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
