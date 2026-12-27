import { supabase } from "@/integrations/supabase/client";
import {
  EdgeHttpError,
  EdgeRateLimitError,
  EdgeValidationError,
  invokeFn,
} from "@/lib/edge/invoke";
import { logger } from "@/utils/logger";

/**
 * F093: login passa pela edge `auth-login`, que consulta e alimenta o bloqueio por tentativas
 * (`login_attempts`). Antes o navegador chamava `signInWithPassword` direto e nada contava as
 * tentativas — a senha podia ser testada sem limite.
 *
 * Fallback: se a função estiver fora do ar (rede, 5xx), o login direto continua valendo. Perder
 * acesso por causa do contador seria pior do que ficar sem bloqueio por alguns minutos.
 */
export interface SessaoDoLogin {
  access_token: string;
  refresh_token: string;
}

interface RespostaAuthLogin {
  session?: SessaoDoLogin | null;
}

function ehBloqueio(mensagem: string): boolean {
  return /Muitas tentativas/i.test(mensagem);
}

function mensagemDoErro(erro: unknown): string {
  if (erro instanceof EdgeValidationError) return erro.message;
  if (erro instanceof EdgeRateLimitError) return erro.message;
  if (erro instanceof EdgeHttpError) return erro.message;
  return erro instanceof Error ? erro.message : String(erro);
}

export async function entrarComBloqueio(
  email: string,
  password: string
): Promise<{ error: Error | null }> {
  try {
    const dados = await invokeFn<{ email: string; password: string }, RespostaAuthLogin>(
      "auth-login",
      { email, password }
    );
    const sessao = dados?.session;
    if (!sessao?.access_token || !sessao?.refresh_token) {
      return { error: new Error("Resposta inválida do servidor de login") };
    }
    // Aplicar a sessão devolvida dispara o onAuthStateChange que o AuthProvider já escuta.
    const { error } = await supabase.auth.setSession({
      access_token: sessao.access_token,
      refresh_token: sessao.refresh_token,
    });
    return { error: error as Error | null };
  } catch (erro) {
    const mensagem = mensagemDoErro(erro);
    // Qualquer resposta da própria edge (4xx: credencial errada, bloqueio, payload) repassa a
    // mensagem. O rate limit por IP cai aqui como 429 — a edge manda `retry_after_seconds` no
    // corpo, que o cliente tipado expõe em `details`, e não há propriedade dedicada como no
    // `EdgeRateLimitError`. Classificar só 423/`Muitas tentativas` fazia o 429 virar login
    // direto, que é justamente o que a edge evita (10 tentativas por minuto por IP).
    // `EdgeRateLimitError` estende `Error`, não `EdgeHttpError` (src/lib/edge/invoke.ts:76):
    // sem citá-lo aqui o 429 da edge caía no fallback abaixo e o login direto testava a senha
    // assim mesmo — o limite de 10 tentativas por minuto por IP não valia nada.
    //
    // `invokeFn` também embrulha em `EdgeHttpError` o que não é resposta da função: falha de rede
    // ou CORS (sem `status`), 404 (não publicada) e 5xx. Nesses casos vale o login direto.
    const foraDoAr =
      erro instanceof EdgeHttpError &&
      (erro.status === undefined || erro.status === 404 || erro.status >= 500);
    if (
      !foraDoAr &&
      (erro instanceof EdgeValidationError ||
        erro instanceof EdgeHttpError ||
        erro instanceof EdgeRateLimitError ||
        ehBloqueio(mensagem))
    ) {
      return { error: new Error(mensagem) };
    }
    logger.warn("auth-login indisponível; usando login direto", { erro: mensagem });
    const { error } = (await supabase.auth.signInWithPassword({ email, password })) ?? {};
    return { error: (error as Error | null) ?? null };
  }
}
