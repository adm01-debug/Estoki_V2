// Helpers de distribuição de tarefas, compartilhados por `picking-assign` (escreve) e
// `picking-operadores` (só lê). Sempre escopados pelo tenant da sessão: quem chama usa
// service_role, que ignora RLS.
// deno-lint-ignore no-explicit-any
export type Cliente = any;

// Só papéis que existem em `app_role` (operador/supervisor/admin): a lista antiga trazia
// "separador", "picker", "estoque" e "gestor", e o Postgres recusa valor fora do enum (22P02),
// o que derrubava a distribuição automática com 500. Admin/supervisor fora do rodízio: quem
// distribui não recebe tarefa automaticamente.
export const PAPEIS_OPERADOR = ["operador"];

export async function cargaAtual(
  supabase: Cliente,
  tenantId: string,
): Promise<Map<string, number>> {
  const { data, error } = await supabase
    .from("tarefas")
    .select("operador_id")
    .eq("tenant_id", tenantId)
    .in("status", ["pendente", "em_andamento", "atribuida"])
    .not("operador_id", "is", null);
  if (error) throw error;
  const carga = new Map<string, number>();
  for (const linha of (data ?? []) as { operador_id: string }[]) {
    carga.set(linha.operador_id, (carga.get(linha.operador_id) ?? 0) + 1);
  }
  return carga;
}

export async function operadoresDisponiveis(
  supabase: Cliente,
  tenantId: string,
): Promise<{ id: string; nome: string | null }[]> {
  const { data: papeis, error: erroPapeis } = await supabase
    .from("user_roles")
    .select("user_id, role")
    .eq("tenant_id", tenantId)
    .in("role", PAPEIS_OPERADOR);
  if (erroPapeis) throw erroPapeis;

  const ids = [...new Set(((papeis ?? []) as { user_id: string }[]).map((p) => p.user_id))];
  if (!ids.length) return [];

  const { data: perfis, error: erroPerfis } = await supabase
    .from("profiles")
    .select("id, nome")
    .in("id", ids);
  if (erroPerfis) throw erroPerfis;

  return ((perfis ?? []) as { id: string; nome: string | null }[]).map((perfil) => ({
    id: perfil.id,
    nome: perfil.nome,
  }));
}
