/**
 * State Machines — Explicit status transitions for WMS entities
 */

import type { Database } from "@/integrations/supabase/types";

// ── Type aliases ───────────────────────────────────────────
type StatusRecebimento = Database["public"]["Enums"]["status_recebimento"];
type StatusTarefa = Database["public"]["Enums"]["status_tarefa"];
type StatusOnda = Database["public"]["Enums"]["status_onda"];
type StatusEntrega = Database["public"]["Enums"]["status_entrega"];
type StatusCiclo = Database["public"]["Enums"]["status_ciclo_inventario"];
type StatusContagem = Database["public"]["Enums"]["status_contagem"];
type StatusAlerta = Database["public"]["Enums"]["status_alerta"];
type StatusRomaneio = Database["public"]["Enums"]["status_romaneio"];

// ── Transition maps ───────────────────────────────────────
const loteTransitions: Record<StatusRecebimento, readonly StatusRecebimento[]> = {
  // Quarentena e alcancavel de qualquer status ativo: bloqueio manual na tela de Lotes
  // e bloqueio automatico de vencidos em Automacoes. A liberacao devolve o lote ja
  // conferido (fluxo real de Lotes.tsx), ou recebido/cancelado.
  aguardando: ["em_transito", "cancelado", "quarentena"],
  em_transito: ["recebido", "cancelado", "quarentena"],
  recebido: ["em_conferencia", "quarentena"],
  em_conferencia: ["conferido", "divergencia", "quarentena"],
  conferido: ["quarentena"],
  divergencia: ["em_conferencia", "conferido", "cancelado", "quarentena"],
  cancelado: [],
  quarentena: ["conferido", "recebido", "cancelado"],
};

const tarefaTransitions: Record<StatusTarefa, readonly StatusTarefa[]> = {
  // `pendente` -> `em_andamento` direto: a tela de tarefas permite iniciar sem distribuir.
  pendente: ["atribuida", "em_andamento", "bloqueada"],
  atribuida: ["em_andamento", "pendente", "bloqueada"],
  em_andamento: ["concluida", "bloqueada", "pendente", "cancelada", "atrasada"],
  concluida: [],
  bloqueada: ["pendente", "atribuida", "cancelada"],
  atrasada: ["pendente", "em_andamento", "cancelada"],
  cancelada: [],
};

const ondaTransitions: Record<StatusOnda, readonly StatusOnda[]> = {
  pendente: ["em_andamento", "cancelada"],
  em_andamento: ["concluida", "cancelada"],
  concluida: [],
  cancelada: [],
};

const entregaTransitions: Record<StatusEntrega, readonly StatusEntrega[]> = {
  pendente: ["em_rota", "reagendado"],
  em_rota: ["entregue", "recusado", "parcial", "reagendado"],
  entregue: [],
  recusado: ["reagendado", "pendente"],
  parcial: ["em_rota", "entregue"],
  reagendado: ["pendente", "em_rota"],
};

const cicloTransitions: Record<StatusCiclo, readonly StatusCiclo[]> = {
  agendado: ["em_andamento", "cancelado"],
  em_andamento: ["concluido", "cancelado"],
  concluido: [],
  cancelado: [],
};

const contagemTransitions: Record<StatusContagem, readonly StatusContagem[]> = {
  pendente: ["em_andamento"],
  em_andamento: ["concluido", "divergencia"],
  concluido: [],
  divergencia: ["em_andamento", "concluido"],
};

const romaneioTransitions: Record<StatusRomaneio, readonly StatusRomaneio[]> = {
  rascunho: ["confirmado", "em_transito", "cancelado"],
  confirmado: ["em_transito", "cancelado"],
  em_transito: ["entregue", "parcial", "cancelado"],
  entregue: [],
  parcial: ["em_transito", "entregue", "cancelado"],
  cancelado: [],
};

const alertaTransitions: Record<StatusAlerta, readonly StatusAlerta[]> = {
  ativo: ["reconhecido", "resolvido", "ignorado"],
  reconhecido: ["resolvido", "ignorado"],
  resolvido: [],
  ignorado: [],
};

// ── Entity registry ────────────────────────────────────────
type EntityType =
  "lote" | "tarefa" | "onda" | "entrega" | "romaneio" | "ciclo" | "contagem" | "alerta";

type StatusOf<E extends EntityType> = E extends "lote"
  ? StatusRecebimento
  : E extends "tarefa"
    ? StatusTarefa
    : E extends "onda"
      ? StatusOnda
      : E extends "entrega"
        ? StatusEntrega
        : E extends "romaneio"
          ? StatusRomaneio
          : E extends "ciclo"
            ? StatusCiclo
            : E extends "contagem"
              ? StatusContagem
              : E extends "alerta"
                ? StatusAlerta
                : never;

const transitionMaps: Record<EntityType, Record<string, readonly string[]>> = {
  lote: loteTransitions,
  tarefa: tarefaTransitions,
  onda: ondaTransitions,
  entrega: entregaTransitions,
  romaneio: romaneioTransitions,
  ciclo: cicloTransitions,
  contagem: contagemTransitions,
  alerta: alertaTransitions,
};

// ── Public API ─────────────────────────────────────────────
export function canTransition<E extends EntityType>(
  entity: E,
  from: StatusOf<E>,
  to: StatusOf<E>
): boolean {
  const map = transitionMaps[entity];
  const allowed = map[from as string];
  if (!allowed) return false;
  return allowed.includes(to as string);
}

export function getNextStatuses<E extends EntityType>(
  entity: E,
  current: StatusOf<E>
): readonly StatusOf<E>[] {
  const map = transitionMaps[entity];
  return (map[current as string] ?? []) as StatusOf<E>[];
}

export function isTerminal<E extends EntityType>(entity: E, status: StatusOf<E>): boolean {
  return getNextStatuses(entity, status).length === 0;
}

export function assertTransition<E extends EntityType>(
  entity: E,
  from: StatusOf<E>,
  to: StatusOf<E>
): void {
  if (!canTransition(entity, from, to)) {
    const allowed = getNextStatuses(entity, from);
    throw new Error(
      `Invalid ${entity} transition: "${String(from)}" → "${String(to)}". ` +
        `Allowed: [${allowed.map(String).join(", ")}]`
    );
  }
}

export type { EntityType, StatusOf };
