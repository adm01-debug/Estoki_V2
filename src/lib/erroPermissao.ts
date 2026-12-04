import type { PostgrestError } from "@supabase/supabase-js";

/**
 * A RLS recusa a gravacao com 42501 (`insufficient_privilege`) e o erro cru do
 * Postgres chegava em ingles na tela. Aqui o codigo vira uma frase util.
 */
export function mensagemDeErro(erro: unknown, acao: string): string {
  const e = erro as Partial<PostgrestError> | null | undefined;
  const texto = typeof e?.message === "string" ? e.message : "";

  if (e?.code === "42501" || /row-level security/i.test(texto)) {
    return `Seu perfil nao tem permissao para ${acao}. Peca a um supervisor.`;
  }

  return erro instanceof Error ? erro.message : String(erro);
}
