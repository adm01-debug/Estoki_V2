// Helpers de distribuição de tarefas, compartilhados por `picking-assign` (escreve) e
// `picking-assign` com `listar_operadores` (só lê). Sempre escopados pelo tenant da sessão: quem chama usa
// service_role, que ignora RLS.
// deno-lint-ignore no-explicit-any
export type Cliente = any;

// Só papéis que existem em `app_role` (operador/supervisor/admin): a lista antiga trazia
// "separador", "picker", "estoque" e "gestor", e o Postgres recusa valor fora do enum (22P02),
// o que derrubava a distribuição automática com 500. Admin/supervisor fora do rodízio: quem
// distribui não recebe tarefa automaticamente.
export const PAPEIS_OPERADOR = ["operador"];

/** Status em que a tarefa ainda aceita (re)atribuição. */
export const STATUS_ATRIBUIVEIS = ["pendente", "atribuida"];

// `warehouseId` (filial) é opcional em todos os helpers: ausente = comportamento anterior, só
// tenant. Presente, filtra `tarefas.warehouse_id` / `profiles.warehouse_id`.
export async function cargaAtual(
  supabase: Cliente,
  tenantId: string,
  warehouseId?: string | null,
): Promise<Map<string, number>> {
  let consulta = supabase
    .from("tarefas")
    .select("operador_id")
    .eq("tenant_id", tenantId)
    .in("status", ["pendente", "em_andamento", "atribuida"])
    .not("operador_id", "is", null);
  if (warehouseId) consulta = consulta.eq("warehouse_id", warehouseId);
  const { data, error } = await consulta;
  if (error) throw error;
  const carga = new Map<string, number>();
  for (const linha of (data ?? []) as { operador_id: string }[]) {
    carga.set(linha.operador_id, (carga.get(linha.operador_id) ?? 0) + 1);
  }
  return carga;
}

export interface OperadorElegivel {
  id: string;
  nome: string | null;
  warehouse_id: string | null;
}

export async function operadoresDisponiveis(
  supabase: Cliente,
  tenantId: string,
  warehouseId?: string | null,
): Promise<OperadorElegivel[]> {
  const { data: papeis, error: erroPapeis } = await supabase
    .from("user_roles")
    .select("user_id, role")
    .eq("tenant_id", tenantId)
    .in("role", PAPEIS_OPERADOR);
  if (erroPapeis) throw erroPapeis;

  const ids = [...new Set(((papeis ?? []) as { user_id: string }[]).map((p) => p.user_id))];
  if (!ids.length) return [];

  let consultaPerfis = supabase.from("profiles").select("id, nome, warehouse_id").in("id", ids);
  if (warehouseId) consultaPerfis = consultaPerfis.eq("warehouse_id", warehouseId);
  const { data: perfis, error: erroPerfis } = await consultaPerfis;
  if (erroPerfis) throw erroPerfis;

  return ((perfis ?? []) as OperadorElegivel[]).map((perfil) => ({
    id: perfil.id,
    nome: perfil.nome,
    warehouse_id: perfil.warehouse_id ?? null,
  }));
}

/**
 * Mapa id → nome de TODO `operador_id` presente nas tarefas do tenant (qualquer status, qualquer
 * papel: em produção a maioria das tarefas pertence a admin/supervisor, que não estão na lista de
 * operadores elegíveis ao rodízio). Id sem perfil/nome entra com `null`: o front mostra rótulo
 * neutro, nunca o UUID.
 */
export async function responsaveisDasTarefas(
  supabase: Cliente,
  tenantId: string,
  warehouseId?: string | null,
): Promise<Record<string, string | null>> {
  let consulta = supabase
    .from("tarefas")
    .select("operador_id")
    .eq("tenant_id", tenantId)
    .not("operador_id", "is", null);
  if (warehouseId) consulta = consulta.eq("warehouse_id", warehouseId);
  const { data, error } = await consulta;
  if (error) throw error;

  const ids = [...new Set(((data ?? []) as { operador_id: string }[]).map((l) => l.operador_id))];
  const mapa: Record<string, string | null> = {};
  for (const id of ids) mapa[id] = null;
  if (!ids.length) return mapa;

  const { data: perfis, error: erroPerfis } = await supabase
    .from("profiles")
    .select("id, nome")
    .in("id", ids);
  if (erroPerfis) throw erroPerfis;
  for (const perfil of (perfis ?? []) as { id: string; nome: string | null }[]) {
    mapa[perfil.id] = perfil.nome?.trim() ? perfil.nome : null;
  }
  return mapa;
}

/**
 * UPDATE da atribuição, protegido contra corrida: repete o filtro de status (e, no automático,
 * `operador_id IS NULL`) no próprio UPDATE, porque entre o SELECT que escolheu as tarefas e este
 * UPDATE outro supervisor pode ter atribuído/iniciado a mesma tarefa. O que vale como "atribuídas"
 * é o que o `.select()` devolve, não o tamanho da lista pré-selecionada.
 */
export async function atribuirTarefas(
  supabase: Cliente,
  p: {
    tenantId: string;
    ids: string[];
    operadorId: string;
    automatico: boolean;
    warehouseId?: string | null;
    agora?: string;
  },
): Promise<{ id: string; tipo: string; status: string; operador_id: string }[]> {
  let consulta = supabase
    .from("tarefas")
    .update({
      operador_id: p.operadorId,
      status: "atribuida",
      data_atribuicao: p.agora ?? new Date().toISOString(),
    })
    .eq("tenant_id", p.tenantId)
    .in("id", p.ids)
    .in("status", STATUS_ATRIBUIVEIS);
  if (p.automatico) consulta = consulta.is("operador_id", null);
  if (p.warehouseId) consulta = consulta.eq("warehouse_id", p.warehouseId);
  const { data, error } = await consulta.select("id, tipo, status, operador_id, data_atribuicao");
  if (error) throw error;
  return data ?? [];
}
