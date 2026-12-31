import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play, CheckCircle2, Package, MapPin, Clock, User } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  StatusTarefa,
  TipoTarefa,
  PrioridadeTarefa,
  statusLabels,
  statusColors,
  tipoLabels,
  prioridadeLabels,
  prioridadeColors,
} from "@/types/tarefas";

interface TarefaCardProps {
  tarefa: any;
  onIniciar: (id: string) => void;
  onConcluir: (id: string) => void;
  /** #225 item 4: selecao para acoes em lote (separar/etiquetar). */
  selecionada?: boolean;
  onSelecionar?: (id: string) => void;
  /** Nome do operador responsável; `null`/ausente com `exibirOperador` mostra "Sem operador". */
  operadorNome?: string | null;
  exibirOperador?: boolean;
  /** Seletor de atribuição (só supervisor/admin). */
  atribuicao?: ReactNode;
}

export function TarefaCard({
  tarefa,
  onIniciar,
  onConcluir,
  selecionada,
  onSelecionar,
  operadorNome,
  exibirOperador,
  atribuicao,
}: TarefaCardProps) {
  const { t } = useTranslation();
  return (
    <Card className="transition-colors hover:border-primary/50">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          {onSelecionar && (
            <Checkbox
              aria-label={`Selecionar ${tarefa.instrucoes || tarefa.descricao || tarefa.id}`}
              checked={!!selecionada}
              onCheckedChange={() => onSelecionar(tarefa.id)}
              className="mt-1"
            />
          )}
          <div className="flex-1">
            <div className="mb-1 flex items-center gap-2">
              <Badge
                variant="outline"
                className={statusColors[tarefa.status as StatusTarefa] || ""}
              >
                {statusLabels[tarefa.status as StatusTarefa] || tarefa.status}
              </Badge>
              <Badge variant="outline">
                {tipoLabels[tarefa.tipo as TipoTarefa] || tarefa.tipo}
              </Badge>
              <Badge
                variant="outline"
                className={prioridadeColors[tarefa.prioridade as PrioridadeTarefa] || ""}
              >
                {prioridadeLabels[tarefa.prioridade as PrioridadeTarefa] || tarefa.prioridade}
              </Badge>
            </div>
            <p className="font-medium">{tarefa.instrucoes || "Tarefa sem descrição"}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
              {tarefa.quantidade && (
                <span className="flex items-center gap-1">
                  <Package className="h-3 w-3" />
                  {tarefa.quantidade} un
                </span>
              )}
              {tarefa.posicao_destino && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {tarefa.posicao_destino}
                </span>
              )}
              {exibirOperador && (
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {operadorNome ?? t("distribuicaoTarefas.semOperador")}
                </span>
              )}
              {tarefa.created_at && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {format(new Date(tarefa.created_at), "dd/MM HH:mm", { locale: ptBR })}
                </span>
              )}
            </div>
            {tarefa.quantidade_executada != null && tarefa.quantidade && (
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs">
                  <span>
                    {tarefa.quantidade_executada} / {tarefa.quantidade}
                  </span>
                  <span>
                    {((tarefa.quantidade_executada / tarefa.quantidade) * 100).toFixed(0)}%
                  </span>
                </div>
                <Progress
                  value={(tarefa.quantidade_executada / tarefa.quantidade) * 100}
                  className="h-2"
                />
              </div>
            )}
            {atribuicao && <div className="mt-3">{atribuicao}</div>}
          </div>
          <div className="flex gap-2">
            {(tarefa.status === "pendente" || tarefa.status === "atribuida") && (
              <Button size="sm" onClick={() => onIniciar(tarefa.id)}>
                <Play className="h-4 w-4" />
              </Button>
            )}
            {tarefa.status === "em_andamento" && (
              <Button size="sm" variant="outline" onClick={() => onConcluir(tarefa.id)}>
                <CheckCircle2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
