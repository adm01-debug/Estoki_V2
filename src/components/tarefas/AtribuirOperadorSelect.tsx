import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OperadorDistribuicao } from "@/services/distribuicaoTarefasService";

interface AtribuirOperadorSelectProps {
  tarefaId: string;
  operadorAtualId: string | null | undefined;
  /** Nome do responsável atual; mostrado mesmo quando ele não está na lista elegível (admin/supervisor). */
  operadorAtualNome?: string | null;
  operadores: OperadorDistribuicao[];
  carregando: boolean;
  erro: boolean;
  atribuindo: boolean;
  onAtribuir: (tarefaId: string, operadorId: string) => void;
  onRecarregar: () => void;
}

/** Seletor de operador de uma tarefa. Só aparece para supervisor/admin (decisão da página). */
export function AtribuirOperadorSelect({
  tarefaId,
  operadorAtualId,
  operadorAtualNome,
  operadores,
  carregando,
  erro,
  atribuindo,
  onAtribuir,
  onRecarregar,
}: AtribuirOperadorSelectProps) {
  const { t } = useTranslation();

  if (carregando) {
    return (
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" />
        {t("distribuicaoTarefas.carregandoOperadores")}
      </span>
    );
  }

  if (erro) {
    return (
      <div className="flex items-center gap-2 text-xs text-destructive">
        <span>{t("distribuicaoTarefas.operadoresErro")}</span>
        <Button size="sm" variant="outline" onClick={onRecarregar}>
          {t("distribuicaoTarefas.tentarNovamente")}
        </Button>
      </div>
    );
  }

  if (operadores.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">
        {t("distribuicaoTarefas.nenhumOperador")}
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={operadorAtualId ?? ""}
        onValueChange={(operadorId) => {
          if (operadorId && operadorId !== operadorAtualId) onAtribuir(tarefaId, operadorId);
        }}
        disabled={atribuindo}
      >
        <SelectTrigger
          aria-label={t("distribuicaoTarefas.atribuirLabel")}
          className="h-8 w-[200px]"
        >
          <SelectValue placeholder={t("distribuicaoTarefas.selecione")} />
        </SelectTrigger>
        <SelectContent>
          {operadorAtualId && !operadores.some((op) => op.id === operadorAtualId) && (
            <SelectItem value={operadorAtualId} disabled>
              {operadorAtualNome ?? t("distribuicaoTarefas.responsavel")}
            </SelectItem>
          )}
          {operadores.map((op) => (
            <SelectItem key={op.id} value={op.id}>
              {t("distribuicaoTarefas.cargaItem", {
                nome: op.nome ?? t("distribuicaoTarefas.responsavel"),
                carga: op.carga,
              })}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {atribuindo && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
    </div>
  );
}
