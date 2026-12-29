import { useQuery } from "@tanstack/react-query";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { supabase } from "@/integrations/supabase/client";

export interface TenantSummary {
  id: string;
  nome: string;
  slug: string;
  plano: "free" | "pro" | "enterprise";
  papel: "owner" | "admin" | "member";
}

/**
 * Retorna os tenants aos quais o usuário autenticado pertence.
 * O primeiro item é considerado o "tenant atual" (mesmo critério de
 * `public.current_tenant_id()` no banco).
 */
export function useUserTenants() {
  return useQuery({
    queryKey: ["user-tenants"],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<TenantSummary[]> => {
      // A RLS deixa o admin ler os vinculos de todos os membros: sem filtrar pelo proprio
      // usuario, a mesma empresa vinha repetida, uma por membro.
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return [];
      // Empresa fora do teto nao aparecia no seletor de tenant do usuario.
      const { linhas: data } = await buscarPaginado<any>(
        (de, ate) =>
          supabase
            .from("tenant_members")
            .select("papel, tenants:tenant_id ( id, nome, slug, plano )")
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: true })
            .order("id")
            .range(de, ate) as never
      );
      return (data ?? [])
        .map((row: any) => {
          const t = row.tenants;
          if (!t) return null;
          return {
            id: t.id,
            nome: t.nome,
            slug: t.slug,
            plano: t.plano,
            papel: row.papel,
          } as TenantSummary;
        })
        .filter(Boolean) as TenantSummary[];
    },
  });
}

export function useCurrentTenant() {
  const q = useUserTenants();
  return {
    ...q,
    tenant: q.data?.[0] ?? null,
  };
}
