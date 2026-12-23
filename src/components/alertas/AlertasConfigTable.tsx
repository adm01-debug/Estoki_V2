import { useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { Database } from "@/integrations/supabase/types";

type ConfigRow = Database["public"]["Tables"]["alertas_config"]["Row"];

export interface ConfigAlerta {
  id: string;
  tipo: ConfigRow["tipo"];
  descricao: string | null;
  threshold_valor: number | null;
  threshold_dias: number | null;
  severidade: ConfigRow["severidade"];
  ativo: boolean;
  notificar_email: boolean | null;
  notificar_push: boolean | null;
}

export type AlteracaoAlerta = Partial<
  Pick<
    ConfigRow,
    | "ativo"
    | "threshold_valor"
    | "threshold_dias"
    | "severidade"
    | "notificar_email"
    | "notificar_push"
  >
>;

// O que a tela tem permissão de gravar em alertas_config. Antes a unica validacao era
// um `Number.isFinite` solto: limiar negativo ou fracionario seguia para o banco.
const alteracaoSchema = z.object({
  ativo: z.boolean().optional(),
  threshold_valor: z.number().int().min(0).nullable().optional(),
  threshold_dias: z.number().int().min(0).nullable().optional(),
  severidade: z.enum(["info", "aviso", "critico", "urgente"]).optional(),
  notificar_email: z.boolean().optional(),
  notificar_push: z.boolean().optional(),
});

const SEVERIDADES: { valor: ConfigRow["severidade"]; rotulo: string }[] = [
  { valor: "info", rotulo: "Informativo" },
  { valor: "aviso", rotulo: "Aviso" },
  { valor: "critico", rotulo: "Crítico" },
  { valor: "urgente", rotulo: "Urgente" },
];

// Qual coluna cada tipo de alerta usa como limiar. A seed nasce com os dois nulos em
// estoque_minimo, estoque_maximo e ponto_pedido (20261130120000_UI_alertas_config_edicao.sql),
// então o tipo — não o valor atual — decide onde gravar o primeiro limiar.
const TIPOS_EM_DIAS: ReadonlySet<ConfigRow["tipo"]> = new Set([
  "posicao_ociosa",
  "vencimento_proximo",
  "item_sem_movimentacao",
]);

const VARIANTE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  urgente: "destructive",
  critico: "destructive",
  aviso: "default",
  info: "secondary",
};

interface Props {
  configAlertas: ConfigAlerta[];
  podeEditar?: boolean;
  onSalvar?: (
    tipo: ConfigAlerta["tipo"],
    alteracao: AlteracaoAlerta
  ) => Promise<boolean> | boolean | void;
}

function LinhaConfig({
  config,
  podeEditar,
  onSalvar,
}: {
  config: ConfigAlerta;
  podeEditar: boolean;
  onSalvar?: Props["onSalvar"];
}) {
  const { t } = useTranslation();
  const semLimiar = config.threshold_valor == null && config.threshold_dias == null;
  const usaDias = semLimiar ? TIPOS_EM_DIAS.has(config.tipo) : config.threshold_dias != null;
  const original = usaDias ? config.threshold_dias : config.threshold_valor;
  const [valor, setValor] = useState(original == null ? "" : String(original));
  const [severidade, setSeveridade] = useState(config.severidade);
  const [salvando, setSalvando] = useState(false);
  const alterado =
    valor.trim() !== (original == null ? "" : String(original)) || severidade !== config.severidade;

  const salvar = async (alteracao: AlteracaoAlerta) => {
    if (!onSalvar) return;
    const validado = alteracaoSchema.safeParse(alteracao);
    if (!validado.success) return;
    setSalvando(true);
    try {
      await onSalvar(config.tipo, validado.data);
    } finally {
      setSalvando(false);
    }
  };

  const salvarFormulario = async () => {
    const alteracao: AlteracaoAlerta = {};
    if (severidade !== config.severidade) alteracao.severidade = severidade;

    const numero = valor.trim() === "" ? null : Number(valor);
    if (usaDias && numero !== config.threshold_dias) alteracao.threshold_dias = numero;
    if (!usaDias && numero !== config.threshold_valor) alteracao.threshold_valor = numero;

    if (Object.keys(alteracao).length === 0) return;
    await salvar(alteracao);
  };

  return (
    <TableRow>
      <TableCell className="font-medium">{config.tipo}</TableCell>
      <TableCell className="hidden md:table-cell">{config.descricao}</TableCell>
      <TableCell>
        {semLimiar && !podeEditar ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <div className="flex items-center gap-2">
            <Input
              aria-label={`Limiar de ${config.tipo}`}
              className="h-8 w-24"
              disabled={!podeEditar || salvando}
              min={0}
              onChange={(e) => setValor(e.target.value)}
              placeholder={t("alerts.thresholdPlaceholder")}
              type="number"
              value={valor}
            />
            <span className="text-xs text-muted-foreground">{usaDias ? "dias" : "un."}</span>
          </div>
        )}
      </TableCell>
      <TableCell>
        {podeEditar ? (
          <Select
            onValueChange={(v) => setSeveridade(v as ConfigRow["severidade"])}
            value={severidade}
          >
            <SelectTrigger aria-label={`Severidade de ${config.tipo}`} className="h-8 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SEVERIDADES.map((s) => (
                <SelectItem key={s.valor} value={s.valor}>
                  {s.rotulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Badge variant={VARIANTE[config.severidade] || "secondary"}>{config.severidade}</Badge>
        )}
      </TableCell>
      <TableCell>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Switch
              aria-label={`Notificar por e-mail ${config.tipo}`}
              checked={config.notificar_email ?? false}
              disabled={!podeEditar || salvando}
              onCheckedChange={(v) => salvar({ notificar_email: v })}
            />
            <Label className="text-xs text-muted-foreground">{t("alerts.notifyEmail")}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              aria-label={`Notificar por push ${config.tipo}`}
              checked={config.notificar_push ?? false}
              disabled={!podeEditar || salvando}
              onCheckedChange={(v) => salvar({ notificar_push: v })}
            />
            <Label className="text-xs text-muted-foreground">{t("alerts.notifyPush")}</Label>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Switch
            aria-label={`Ativar ${config.tipo}`}
            checked={config.ativo}
            disabled={!podeEditar || salvando}
            onCheckedChange={(v) => salvar({ ativo: v })}
          />
          <Label className="text-xs text-muted-foreground">
            {config.ativo ? "Ativo" : "Inativo"}
          </Label>
        </div>
      </TableCell>
      {podeEditar && (
        <TableCell className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
          <Button
            disabled={!alterado || salvando}
            onClick={salvarFormulario}
            size="sm"
            variant="outline"
          >
            Salvar
          </Button>
        </TableCell>
      )}
    </TableRow>
  );
}

export function AlertasConfigTable({ configAlertas, podeEditar = false, onSalvar }: Props) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Configurações de Alertas</CardTitle>
        <CardDescription>
          {podeEditar
            ? "Ligue, desligue e ajuste o limiar e a severidade de cada tipo de alerta. A geração de alertas usa exatamente estes valores."
            : "Somente administradores podem alterar estas configurações."}
        </CardDescription>
        <CardDescription>{t("alerts.notifyWithoutChannel")}</CardDescription>
      </CardHeader>
      <CardContent>
        {configAlertas.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">
            Nenhuma configuração encontrada. Rode a migration de configuração de alertas.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="hidden md:table-cell">Descrição</TableHead>
                  <TableHead>Limiar</TableHead>
                  <TableHead>Severidade</TableHead>
                  <TableHead>{t("alerts.notifyColumn")}</TableHead>
                  <TableHead>Ativo</TableHead>
                  {podeEditar && (
                    <TableHead className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                      Ações
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {configAlertas.map((config) => (
                  <LinhaConfig
                    key={`${config.id}-${config.ativo}-${config.threshold_valor}-${config.threshold_dias}-${config.severidade}-${config.notificar_email}-${config.notificar_push}`}
                    config={config}
                    podeEditar={podeEditar}
                    onSalvar={onSalvar}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
