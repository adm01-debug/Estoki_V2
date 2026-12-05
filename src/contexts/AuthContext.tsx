import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { authService, type AppRole, type Profile } from "@/services/authService";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: AppRole | null;
  loading: boolean;
  roleLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  /**
   * `tenantSlug` e opcional e so viaja como metadado: quem decide o vinculo e o trigger
   * `attach_user_to_default_tenant` no banco, que ignora slug inexistente e cai no 'default'.
   */
  signUp: (
    email: string,
    password: string,
    nome: string,
    tenantSlug?: string
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<{ error: Error | null }>;
  updateProfile: (
    updates: Partial<Pick<Profile, "nome" | "avatar_url" | "departamento">>
  ) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
  hasRole: (requiredRole: AppRole) => boolean;
  canAccess: (allowedRoles: AppRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);

  const fetchUserData = useCallback(async (userId: string) => {
    setRoleLoading(true);
    try {
      const { profile: userProfile, role: userRole } = await authService.getUserData(userId);
      if (userProfile) setProfile(userProfile);
      if (userRole) setRole(userRole);
      return { profile: userProfile, role: userRole };
    } catch (error) {
      logger.error("Erro ao sincronizar dados do usuário:", error);
      return { profile: null, role: null };
    } finally {
      setRoleLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    // 1) Subscribe BEFORE calling getSession (recommended Supabase pattern).
    //    INITIAL_SESSION fires on subscribe with the current session.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!mounted) return;

      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        // Defer Supabase calls to avoid the known deadlock when invoked
        // synchronously inside the auth state change callback.
        setRoleLoading(true);
        setTimeout(() => {
          if (mounted) {
            void fetchUserData(currentSession.user.id);
          }
        }, 0);
      } else {
        setProfile(null);
        setRole(null);
        setRoleLoading(false);
      }

      // Any auth event (including INITIAL_SESSION) means hydration is done.
      setLoading(false);
    });

    // 2) Safety net: if onAuthStateChange never fires (network failure, etc.),
    //    force loading=false after 6s so the app does not hang on a spinner.
    const safety = setTimeout(() => {
      if (mounted) {
        setLoading((prev) => {
          if (prev) logger.warn("Auth safety net triggered: forcing loading=false");
          return false;
        });
      }
    }, 6000);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      clearTimeout(safety);
    };
  }, [fetchUserData]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string, nome: string, tenantSlug?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        // Sem tenantSlug o metadado nao e enviado: comportamento identico ao de antes.
        data: { nome, ...(tenantSlug ? { tenant_slug: tenantSlug } : {}) },
      },
    });
    return { error };
  };

  const signOut = async () => {
    const res = await supabase.auth.signOut();
    const { error } = (res ?? { error: null }) as { error: Error | null };
    if (error) {
      // Rede caida ou revoke global falhou: encerra ao menos a sessao local.
      const localRes = await supabase.auth.signOut({ scope: "local" });
      const local = (localRes ?? { error: null }) as { error: Error | null };
      if (local.error) {
        return { error: local.error as Error };
      }
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    setRole(null);
    return { error: null };
  };

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await fetchUserData(user.id);
  }, [user, fetchUserData]);

  const updateProfile = useCallback(
    async (updates: Partial<Pick<Profile, "nome" | "avatar_url" | "departamento">>) => {
      if (!user) return { error: new Error("Usuário não autenticado") };
      try {
        const updated = await authService.updateProfile(user.id, updates);
        if (updated) setProfile(updated);
        return { error: null };
      } catch (e) {
        logger.error("Falha ao atualizar perfil", e);
        return { error: e as Error };
      }
    },
    [user]
  );

  // GUARD: hasRole e hierarquico ("supervisor ou acima") e serve so para a UI;
  // canAccess e inclusao exata e e a unica regra de acesso a rota (ProtectedRoute).
  // Nao trocar um pelo outro: ["supervisor"] via hierarquia barraria o admin, e
  // ["admin","supervisor"] via inclusao nunca abriu para operador.
  const hasRole = (requiredRole: AppRole): boolean => {
    if (!role) return false;
    const hierarchy: Record<AppRole, number> = { operador: 1, supervisor: 2, admin: 3 };
    return hierarchy[role] >= hierarchy[requiredRole];
  };

  const canAccess = (allowedRoles: AppRole[]): boolean => {
    if (!role) return false;
    return allowedRoles.includes(role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        role,
        loading,
        roleLoading,
        signIn,
        signUp,
        signOut,
        updateProfile,
        refreshProfile,
        hasRole,
        canAccess,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
