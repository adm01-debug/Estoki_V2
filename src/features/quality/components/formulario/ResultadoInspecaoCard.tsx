import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { PackageCheck, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ResultadoInspecaoCardProps {
  quantidadeTotal: number | null;
  quantidadeAprovada: number;
  setQuantidadeAprovada: (val: number) => void;
  /** RB-100: soma dos grupos de reprovacao (somente leitura aqui). */
  quantidadeReprovada: number;
  /** RB-100: pecas liberadas para personalizacao (ate o aprovado). */
  quantidadeLiberada: number;
  setQuantidadeLiberada: (val: number) => void;
  observacoes: string;
  setObservacoes: (val: string) => void;
}

export function ResultadoInspecaoCard({
  quantidadeTotal,
  quantidadeAprovada,
  setQuantidadeAprovada,
  quantidadeReprovada,
  quantidadeLiberada,
  setQuantidadeLiberada,
  observacoes,
  setObservacoes,
}: ResultadoInspecaoCardProps) {
  const { t } = useTranslation();
  const totalInformado = quantidadeAprovada + quantidadeReprovada;
  const discrepancia = quantidadeTotal === null ? 0 : totalInformado - quantidadeTotal;

  return (
    <Card className="overflow-hidden border-primary/20 shadow-lg">
      <CardHeader className="border-b border-primary/10 bg-primary/5">
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          Resultado Final da Inspeção
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="aprovados"
                className="text-[10px] font-black tracking-wider text-success uppercase"
              >
                Aprovados
              </label>
              <CheckCircle2 className="h-3 w-3 text-success" />
            </div>
            <Input
              id="aprovados"
              type="number"
              value={quantidadeAprovada}
              onChange={(e) => setQuantidadeAprovada(Number(e.target.value))}
              className="h-12 border-success bg-success/5 text-center text-xl font-black focus:ring-success/20"
              min={0}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="liberadas"
                className="text-[10px] font-black tracking-wider text-primary uppercase"
              >
                {t("triagemConclusao.liberadas")}
              </label>
              <PackageCheck className="h-3 w-3 text-primary" />
            </div>
            <Input
              id="liberadas"
              type="number"
              value={quantidadeLiberada}
              onChange={(e) => setQuantidadeLiberada(Number(e.target.value))}
              className="h-12 border-primary bg-primary/5 text-center text-xl font-black focus:ring-primary/20"
              min={0}
              max={quantidadeAprovada}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="reprovados"
                className="text-[10px] font-black tracking-wider text-destructive uppercase"
              >
                {t("triagemConclusao.reprovadas")}
              </label>
              <XCircle className="h-3 w-3 text-destructive" />
            </div>
            <Input
              id="reprovados"
              type="number"
              value={quantidadeReprovada}
              readOnly
              className="h-12 border-destructive bg-destructive/5 text-center text-xl font-black focus:ring-destructive/20"
              min={0}
            />
          </div>
        </div>

        {discrepancia !== 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex items-center justify-between rounded-xl border p-3",
              discrepancia > 0
                ? "border-warning/20 bg-warning/10 text-warning"
                : "border-destructive/20 bg-destructive/10 text-destructive"
            )}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs font-bold">
                Atenção: Diferença de {Math.abs(discrepancia)} unidade(s) detectada!
              </span>
            </div>
            <Badge variant="outline" className="border-current text-[10px]">
              {discrepancia > 0 ? "Excesso" : "Falta"}
            </Badge>
          </motion.div>
        )}

        <div className="space-y-2">
          <label
            htmlFor="parecer-do-inspetor-observacoes"
            className="text-[10px] font-black tracking-wider text-muted-foreground uppercase"
          >
            Parecer do Inspetor (Observações)
          </label>
          <Textarea
            id="parecer-do-inspetor-observacoes"
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Descreva detalhadamente o estado do lote e as razões de eventuais reprovas..."
            className="min-h-[100px] rounded-xl focus:ring-primary/20"
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-dashed border-border/40 bg-muted/30 p-4">
          <span className="text-xs font-bold text-muted-foreground">Total Processado:</span>
          <span className="text-lg font-black">
            {quantidadeTotal === null ? totalInformado : `${totalInformado} / ${quantidadeTotal}`}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

import { motion } from "framer-motion";
