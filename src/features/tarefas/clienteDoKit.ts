import { supabase } from "@/integrations/supabase/client";

const TABELA_DO_KIT = "tarefas_kit";

const nomeNoBanco = (tabela: string): string => (tabela === "tarefas" ? TABELA_DO_KIT : tabela);

type Canal = ReturnType<typeof supabase.channel>;

/** O canal também recebe o nome da tabela, no filtro de `postgres_changes`. */
function canalDoKit(canal: Canal): Canal {
  const on = canal.on.bind(canal) as (...args: unknown[]) => Canal;
  canal.on = ((tipo: unknown, filtro: { table?: string }, aoMudar: unknown) =>
    on(
      tipo,
      filtro?.table ? { ...filtro, table: nomeNoBanco(filtro.table) } : filtro,
      aoMudar
    )) as Canal["on"];
  return canal;
}

/**
 * O mesmo cliente do app, trocando só o nome da tabela de tarefas. Sem isto a tela do kit lê a fila
 * do armazém, que tem outras colunas, e não abre.
 */
export const clienteDoKit: typeof supabase = new Proxy(supabase, {
  get(alvo, chave) {
    if (chave === "from") return (tabela: string) => alvo.from(nomeNoBanco(tabela) as never);
    if (chave === "channel")
      return (...args: Parameters<typeof supabase.channel>) => canalDoKit(alvo.channel(...args));
    const valor = Reflect.get(alvo, chave, alvo) as unknown;
    return typeof valor === "function" ? valor.bind(alvo) : valor;
  },
});
