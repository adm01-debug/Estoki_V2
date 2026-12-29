import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { logger } from "@/utils/logger";
import { highestRole } from "@/utils/role";

export type AppRole = "operador" | "supervisor" | "admin";

export interface Profile {
  id: string;
  nome: string | null;
  email: string | null;
  avatar_url?: string | null;
  departamento?: string | null;
}

// Leitura de papel: tentativas e espera entre elas (backoff linear curto).
const ROLE_TENTATIVAS = 3;
const ROLE_RETRY_MS = 200;

const esperar = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const authService = {
  /**
   * true quando a ultima leitura de papel esgotou as tentativas por erro (rede/500/RLS),
   * false quando a leitura funcionou — inclusive quando o usuario simplesmente nao tem papel.
   */
  ultimaLeituraDePapelFalhou: false,

  async getProfile(userId: string): Promise<Profile | null> {
    if (!userId) return null;
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome, email, avatar_url, departamento")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        logger.error("Erro ao buscar perfil do usuário", error, { userId });
        return null;
      }
      return data;
    } catch (e) {
      logger.error("Exceção ao buscar perfil", e);
      return null;
    }
  },

  /**
   * Le o papel do usuario. Continua fail-closed (erro => null, nunca libera),
   * mas tenta de novo antes de desistir: com as rotas em grupo de papel, um unico
   * erro transitorio na leitura de user_roles (rede, 500) virava "Acesso Negado"
   * em toda a aplicacao, sem recurso a nao ser recarregar a pagina.
   */
  async getRole(userId: string): Promise<AppRole | null> {
    if (!userId) return null;
    for (let tentativa = 1; tentativa <= ROLE_TENTATIVAS; tentativa++) {
      try {
        // Papel fora do teto = usuario sem acesso; a leitura aqui e a porta de entrada do RBAC.
        const { linhas } = await buscarPaginado<{ role: string }>(
          (de, ate) =>
            supabase
              .from("user_roles")
              .select("role")
              .eq("user_id", userId)
              .order("role")
              .order("id")
              .range(de, ate) as never
        );
        const papel = (highestRole(linhas.map((r) => r.role)) as AppRole) || null;
        // Distingue "leu e nao tem papel" de "nao conseguiu ler": a tela precisa dizer
        // "sem permissao cadastrada" (falar com o admin) e nao "erro, tente de novo".
        authService.ultimaLeituraDePapelFalhou = false;
        return papel;
      } catch (e) {
        const ultima = tentativa === ROLE_TENTATIVAS;
        logger.error("Erro ao buscar permissões do usuário", e, { userId, tentativa, ultima });
        if (ultima) {
          authService.ultimaLeituraDePapelFalhou = true;
          return null;
        }
        await esperar(ROLE_RETRY_MS * tentativa);
      }
    }
    return null;
  },

  async getUserData(userId: string) {
    const [profile, role] = await Promise.all([this.getProfile(userId), this.getRole(userId)]);
    return { profile, role };
  },

  async updateProfile(
    userId: string,
    updates: Partial<Pick<Profile, "nome" | "avatar_url" | "departamento">>
  ): Promise<Profile | null> {
    if (!userId) return null;
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select("id, nome, email, avatar_url, departamento")
      .maybeSingle();

    if (error) {
      logger.error("Erro ao atualizar perfil", error, { userId, updates });
      throw error;
    }
    return data;
  },
};
