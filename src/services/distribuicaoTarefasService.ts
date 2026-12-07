import { z } from "zod";
import i18n from "@/i18n";
import { invokeFn, EdgeHttpError, EdgeValidationError } from "@/lib/edge/invoke";

/** Operador do tenant com a carga atual (pendente + atribuída + em andamento). */
const OperadorSchema = z.object({
  id: z.string().uuid(),
  nome: z.string().nullable(),
  carga: z.number().int().nonnegative(),
});
export type OperadorDistribuicao = z.infer<typeof OperadorSchema>;

/** id → nome de TODO responsável presente nas tarefas (inclui admin/supervisor); `null` sem nome. */
export type MapaResponsaveis = Record<string, string | null>;

const ListaOperadoresSchema = z.object({
  success: z.literal(true),
  operadores: z.array(OperadorSchema),
  responsaveis: z.record(z.string(), z.string().nullable()).default({}),
});
export type ListaOperadores = {
  operadores: OperadorDistribuicao[];
  responsaveis: MapaResponsaveis;
};

/** Filial atual vai no corpo só quando resolvida; ausente = a edge escopa só pelo tenant. */
const comFilial = (warehouseId?: string | null) =>
  warehouseId ? { warehouse_id: warehouseId } : {};

/** Resposta de `picking-assign`; `atribuidas: 0` vem sem `tarefas` (mensagem "Sem tarefas pendentes."). */
const AtribuicaoSchema = z.object({
  success: z.literal(true),
  atribuidas: z.number().int().nonnegative(),
  operador_id: z.string().uuid().optional(),
  automatico: z.boolean().optional(),
  mensagem: z.string().optional(),
});
export type ResultadoAtribuicao = z.infer<typeof AtribuicaoSchema>;

export const LIMITE_MIN = 1;
export const LIMITE_MAX = 50;

/**
 * Operadores elegíveis ao rodízio (+ mapa de nomes dos responsáveis das tarefas).
 * Só admin/supervisor (a edge recusa os demais com 403).
 */
export async function listarOperadores(warehouseId?: string | null): Promise<ListaOperadores> {
  const bruto = await invokeFn("picking-assign", {
    listar_operadores: true,
    ...comFilial(warehouseId),
  });
  const { operadores, responsaveis } = ListaOperadoresSchema.parse(bruto);
  return { operadores, responsaveis };
}

/** Atribui uma tarefa `pendente`/`atribuida` ao operador escolhido. */
export async function atribuirTarefa(
  tarefaId: string,
  operadorId: string,
  warehouseId?: string | null
): Promise<ResultadoAtribuicao> {
  const bruto = await invokeFn("picking-assign", {
    tarefa_id: tarefaId,
    operador_id: operadorId,
    ...comFilial(warehouseId),
  });
  return AtribuicaoSchema.parse(bruto);
}

/**
 * Atribui até `limite` tarefas pendentes sem operador ao operador de menor carga
 * (a edge escolhe; as `limite` tarefas vão para o MESMO operador).
 */
export async function distribuirAutomaticamente(
  limite: number,
  warehouseId?: string | null
): Promise<ResultadoAtribuicao> {
  const inteiro = Math.trunc(limite);
  if (!Number.isFinite(inteiro) || inteiro < LIMITE_MIN || inteiro > LIMITE_MAX) {
    throw new RangeError(
      i18n.t("distribuicaoTarefas.erro.limite", { min: LIMITE_MIN, max: LIMITE_MAX })
    );
  }
  const bruto = await invokeFn("picking-assign", {
    auto_assign: true,
    limite: inteiro,
    ...comFilial(warehouseId),
  });
  return AtribuicaoSchema.parse(bruto);
}

/** Traduz o erro da edge (403/404/422) em mensagem para o usuário. */
export function mensagemErroDistribuicao(erro: unknown): string {
  if (erro instanceof EdgeHttpError) {
    if (erro.status === 403) return i18n.t("distribuicaoTarefas.erro.semPermissao");
    if (erro.status === 404) return i18n.t("distribuicaoTarefas.erro.naoEncontrada");
    if (erro.status === 422) return i18n.t("distribuicaoTarefas.erro.naoAceita");
  }
  if (erro instanceof EdgeValidationError) return i18n.t("distribuicaoTarefas.erro.naoAceita");
  if (erro instanceof RangeError) return erro.message;
  return i18n.t("distribuicaoTarefas.erro.generico");
}
