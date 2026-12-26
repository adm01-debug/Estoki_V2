import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import type { MovimentacaoInput } from "@/types/movimentacao";

/**
 * V064 — fila de operacoes feitas sem conexao.
 *
 * Fica em modulo (e nao no hook `useOfflineCache`) porque servicos que rodam
 * fora de componente React — como `movimentacaoService` — tambem precisam
 * enfileirar. O hook le e escreve a mesma chave `wms-pending-ops`.
 */

export const PENDING_OPS_KEY = "wms-pending-ops";
export const PENDING_OPS_EVENT = "wms-pending-ops-changed";

export interface PendingOp {
  id: number;
  createdAt: string;
  table: string;
  type: "insert" | "update" | "rpc";
  data: Record<string, any>;
}

type Listener = (total: number) => void;
const listeners = new Set<Listener>();

export function listarOpsPendentes(): PendingOp[] {
  try {
    const bruto = localStorage.getItem(PENDING_OPS_KEY);
    return bruto ? (JSON.parse(bruto) as PendingOp[]) : [];
  } catch {
    return [];
  }
}

function gravar(ops: PendingOp[]) {
  localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(ops));
  listeners.forEach((l) => l(ops.length));
  window.dispatchEvent(new CustomEvent(PENDING_OPS_EVENT, { detail: ops.length }));
}

export function contarOpsPendentes(): number {
  return listarOpsPendentes().length;
}

/** Avisa quando a fila muda (a pagina de Modo Offline reflete na hora). */
export function assinarOpsPendentes(listener: Listener): () => void {
  listeners.add(listener);
  listener(contarOpsPendentes());
  return () => listeners.delete(listener);
}

export async function enfileirarOp(op: Omit<PendingOp, "id" | "createdAt">): Promise<number> {
  const ops = listarOpsPendentes();
  // O id e o que tira a operacao certa da fila: nao pode repetir no mesmo milissegundo.
  const id = Math.max(Date.now(), ...ops.map((o) => o.id + 1));
  ops.push({ ...op, id, createdAt: new Date().toISOString() });
  gravar(ops);
  return ops.length;
}

async function executarOp(op: PendingOp): Promise<boolean> {
  if (op.table === "movimentacoes_offline") {
    // Reenvio de movimentacao: a RPC e refeita com os mesmos parametros.
    const { kind, input } = op.data as { kind: string; input: Record<string, any> };
    // A fila guarda o que a tela digitou (codigos de posicao): resolve e mapeia como no envio
    // online. Import dinamico porque o servico importa este modulo.
    const { resolverMovimentacao } = await import("@/services/movimentacaoService");
    const r = await resolverMovimentacao(input as MovimentacaoInput);
    const { error } =
      kind === "move_stock"
        ? await supabase.rpc(
            "move_stock" as never,
            {
              p_lote_id: input.lote_id,
              p_from_posicao_id: r.fromPosicaoId,
              p_to_posicao_id: r.toPosicaoId,
              p_quantidade: input.quantidade,
              p_operador_id: input.operador_id,
              p_tipo_evento: r.tipoEvento,
              p_descricao: input.descricao,
            } as never
          )
        : await supabase.rpc(
            "registrar_movimentacao_produto" as never,
            {
              p_produto_id: input.produto_id,
              p_quantidade: input.quantidade,
              p_tipo: r.tipoSemLote,
              p_descricao: input.descricao,
              p_posicao_destino: r.toPosicaoId,
              p_posicao_origem: r.fromPosicaoId,
            } as never
          );
    return !error;
  }

  // Regra de ouro do useOfflineCache: insert/update direto na tabela.
  // O PostgREST devolve falha em `error`, nao lanca excecao.
  if (op.type === "insert") {
    const { error } = await supabase.from(op.table as any).insert(op.data as any);
    return !error;
  }
  const resultado = await supabase
    .from(op.table as any)
    .update(op.data as any)
    .eq("id", op.data.id)
    .select("id");
  try {
    exigirLinhaAfetada(resultado, "sincronizar a operação offline");
    return true;
  } catch {
    return false;
  }
}

export interface OpcoesSync {
  /** Operacoes mais velhas que isto ficam na fila para envio manual. */
  maxIdadeMs?: number;
  /** Pula operacoes lancadas por outro operador neste mesmo navegador. */
  operadorId?: string;
}

async function reenviar({ maxIdadeMs, operadorId }: OpcoesSync): Promise<number> {
  for (const op of listarOpsPendentes()) {
    if (maxIdadeMs && Date.now() - Date.parse(op.createdAt) > maxIdadeMs) continue;
    const autor = op.data?.input?.operador_id;
    if (operadorId && autor && autor !== operadorId) continue;
    try {
      // Sai da fila assim que confirmada: fechar a aba no meio nao reenvia o que ja entrou, e
      // reler aqui preserva o que foi enfileirado durante o envio.
      if (await executarOp(op)) gravar(listarOpsPendentes().filter((o) => o.id !== op.id));
    } catch {
      // fica na fila
    }
  }
  return contarOpsPendentes();
}

let envioAtual: Promise<unknown> = Promise.resolve();

/**
 * Reenvia a fila. Devolve quantas ficaram pendentes (falha de rede ou de negocio).
 * Um envio por vez, inclusive entre abas: dois ao mesmo tempo lancavam a movimentacao em dobro.
 */
export function sincronizarOpsPendentes(opcoes: OpcoesSync = {}): Promise<number> {
  const proximo = envioAtual.then(async (): Promise<number> =>
    navigator.locks
      ? await navigator.locks.request(PENDING_OPS_KEY, () => reenviar(opcoes))
      : await reenviar(opcoes)
  );
  envioAtual = proximo.catch(() => undefined);
  return proximo;
}
