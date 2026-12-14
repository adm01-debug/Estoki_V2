import { useTranslation } from "react-i18next";
import { Boxes, CheckCircle2, ClipboardList, Loader2, Package, Timer, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFluxoHoje, type EtapaFluxo } from "@/hooks/useFluxoHoje";
import { ConsertoRetidosCard } from "./ConsertoRetidosCard";

const ICONES: Record<EtapaFluxo, LucideIcon> = {
  entrada: Truck,
  triagem: ClipboardList,
  armazenagem: Boxes,
  separacao: Package,
  expedicao: Truck,
  entrega: CheckCircle2,
};

function hora(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function FluxoOperacionalPainel() {
  const { t } = useTranslation();
  const { data, isLoading, error } = useFluxoHoje();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
      <Card className="lg:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-bold tracking-wider uppercase">
            <Timer className="h-4 w-4 text-primary" />
            {t("rastreabilidadePainel.titulo")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex h-24 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : error || !data ? (
            <p className="py-6 text-center text-sm text-destructive">
              {t("rastreabilidadePainel.erro")}
            </p>
          ) : (
            <>
              <div className="relative pt-8 pb-4">
                <div className="absolute top-[52px] right-[10%] left-[10%] -z-10 h-0.5 bg-muted-foreground/20" />
                <div className="relative flex items-start justify-between">
                  {data.etapas.map((etapa) => {
                    const Icone = ICONES[etapa.etapa];
                    const ativa = etapa.quantidade > 0;
                    return (
                      <div
                        key={etapa.etapa}
                        className="flex flex-col items-center gap-2"
                        data-testid={`etapa-${etapa.etapa}`}
                      >
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                            ativa
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/20 bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icone className="h-5 w-5" />
                        </div>
                        <div className="text-center">
                          <p
                            className={`text-[10px] font-bold tracking-tight uppercase ${ativa ? "text-foreground" : "text-muted-foreground"}`}
                          >
                            {t(`rastreabilidadePainel.etapas.${etapa.etapa}`)}
                          </p>
                          <p className="text-[9px] text-muted-foreground">
                            {t("rastreabilidadePainel.eventos", { count: etapa.quantidade })}
                            {etapa.ultimo ? ` · ${hora(etapa.ultimo)}` : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="mt-4 rounded-xl border border-dashed border-muted-foreground/20 bg-muted/30 p-3 text-[10px] font-bold text-muted-foreground uppercase">
                {t(
                  data.truncado
                    ? "rastreabilidadePainel.totalLimite"
                    : "rastreabilidadePainel.total",
                  {
                    count: data.total,
                  }
                )}
              </p>
            </>
          )}
        </CardContent>
      </Card>
      <ConsertoRetidosCard />
    </div>
  );
}
