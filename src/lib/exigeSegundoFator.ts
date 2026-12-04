import { supabase } from "@/integrations/supabase/client";

/**
 * A sessao acabou de ser criada com senha (aal1). Se o usuario tem 2FA
 * verificado (aal2 disponivel), ele ainda NAO concluiu o segundo fator:
 * precisa passar por /2fa antes de entrar no sistema.
 *
 * Sem esta checagem o login era considerado completo so com a senha,
 * anulando a protecao do 2FA.
 */
export async function exigeSegundoFator(): Promise<boolean> {
  try {
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error || !data) return false;
    return data.currentLevel === "aal1" && data.nextLevel === "aal2";
  } catch {
    return false;
  }
}
