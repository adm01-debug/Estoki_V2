import { useTranslation } from "react-i18next";
import { ClipboardCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { relatorioTriagem } from "../../services/triagemConclusao";

interface RelatorioTriagemCardProps {
  relatorio: ReturnType<typeof relatorioTriagem>;
  testeFuncionalOk: boolean;
  onTesteFuncionalOk: (ok: boolean) => void;
  testeFuncionalObs: string;
  onTesteFuncionalObs: (obs: string) => void;
}

/** RB-100: relatorio final (aprovadas, reprovadas por destino, liberadas, nao triadas) e
 * teste funcional gravado junto da triagem. */
export function RelatorioTriagemCard({
  relatorio,
  testeFuncionalOk,
  onTesteFuncionalOk,
  testeFuncionalObs,
  onTesteFuncionalObs,
}: RelatorioTriagemCardProps) {
  const { t } = useTranslation();
  const linhas: Array<[string, number | null]> = [
    ["aprovadas", relatorio.aprovada],
    ["reprovadas", relatorio.reprovada],
    ["troca", relatorio.troca],
    ["conserto", relatorio.conserto],
    ["liberadas", relatorio.liberada],
    ["naoTriadas", relatorio.naoTriada],
  ];

  return (
    <Card className="border-primary/20 shadow-md">
      <CardHeader className="border-b border-primary/10 bg-primary/5">
        <CardTitle className="flex items-center gap-2 text-lg">
          <ClipboardCheck className="h-5 w-5 text-primary" />
          {t("triagemConclusao.relatorio.titulo")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {linhas.map(([chave, valor]) => (
            <div key={chave} className="rounded-xl border border-border/40 p-3">
              <dt className="text-[10px] font-bold text-muted-foreground uppercase">
                {t(`triagemConclusao.relatorio.${chave}`)}
              </dt>
              <dd className="text-xl font-black" data-testid={`relatorio-${chave}`}>
                {valor ?? "—"}
              </dd>
            </div>
          ))}
        </dl>
        <div className="space-y-2 rounded-xl border border-dashed border-border/40 p-3">
          <p className="text-[10px] font-bold text-muted-foreground uppercase">
            {t("triagemConclusao.testeFuncional.titulo")}
          </p>
          <div className="flex items-center gap-2">
            <Checkbox
              id="teste-funcional-ok"
              checked={testeFuncionalOk}
              onCheckedChange={(v) => onTesteFuncionalOk(v === true)}
            />
            <label htmlFor="teste-funcional-ok" className="text-sm">
              {t("triagemConclusao.testeFuncional.ok")}
            </label>
          </div>
          <Input
            aria-label={t("triagemConclusao.testeFuncional.obs")}
            placeholder={t("triagemConclusao.testeFuncional.obs")}
            value={testeFuncionalObs}
            onChange={(e) => onTesteFuncionalObs(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
