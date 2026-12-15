import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRecuperacaoMateriais } from "@/hooks/useRecuperacaoMateriais";

// Mesma regra do KPI "aguardando" de SetorConserto.tsx: status fora de recuperado/sucata
// conta como em recuperação; retidas = original - recuperadas - perdas.
const FINALIZADOS = ["recuperado", "sucata"];

export function ConsertoRetidosCard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { recuperacoes, isLoading, error } = useRecuperacaoMateriais();

  const retidas = useMemo(
    () =>
      recuperacoes
        .filter((r) => !FINALIZADOS.includes(r.status ?? ""))
        .reduce(
          (acc, r) =>
            acc +
            (r.quantidade_original - (r.quantidade_recuperada ?? 0) - (r.quantidade_perda ?? 0)),
          0
        ),
    [recuperacoes]
  );

  return (
    <Card className="border-destructive/20 bg-destructive/5">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-bold text-destructive uppercase">
          <AlertTriangle className="h-4 w-4" />
          {t("rastreabilidadePainel.conserto.titulo")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-1 flex items-end justify-between">
            <p
              className="text-2xl font-black tracking-tighter text-destructive"
              data-testid="pecas-retidas"
            >
              {isLoading ? "…" : error ? "—" : retidas}
            </p>
            <p className="text-[10px] font-bold text-destructive/60 uppercase">
              {t("rastreabilidadePainel.conserto.retidas")}
            </p>
          </div>
          <p className="text-[10px] leading-tight text-muted-foreground">
            {error
              ? t("rastreabilidadePainel.conserto.erro")
              : t("rastreabilidadePainel.conserto.descricao")}
          </p>
        </div>
        <div className="border-t border-destructive/10 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/setor-conserto")}
            className="h-8 w-full rounded-lg border-destructive/20 text-[10px] font-bold text-destructive uppercase hover:bg-destructive/10"
          >
            {t("rastreabilidadePainel.conserto.verItens")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
