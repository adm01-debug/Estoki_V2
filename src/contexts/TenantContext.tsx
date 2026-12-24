import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { useUserTenants, type TenantSummary } from "@/hooks/useCurrentTenant";

/**
 * Unidade (tenant) e filial (armazem) da sessao, num unico provider.
 *
 * `tenantAtual` nasce da MESMA fonte que a RLS usa — a RPC `current_tenant_id()` — e nao do
 * primeiro vinculo ordenado no cliente: se o front escolhesse por outro critario, a tela
 * discordaria do que o banco deixa ler. Quando a RPC falha ou devolve nulo, cai no primeiro
 * tenant da lista (mesmo critério de `useCurrentTenant`) em vez de ficar sem tenant.
 *
 * A troca de tenant/filial e de TELA: sem o Auth Hook de JWT (etapa 072) ela nao muda o que a RLS
 * libera, e sem policy por filial (etapa 128) qualquer requisicao direta ao PostgREST continua
 * vendo todas as filiais. Nao e isolamento.
 */
export interface FilialResumo {
  id: string;
  codigo: string;
  nome: string;
  ativo: boolean;
}

interface TenantContextValue {
  tenants: TenantSummary[];
  tenantAtual: string | null;
  setTenant: (id: string) => void;
  filiais: FilialResumo[];
  filialAtual: string | null;
  setFilialAtual: (id: string) => void;
  isLoading: boolean;
  error: Error | null;
}

const CHAVE_TENANT = "estoki.tenant-atual";
const CHAVE_FILIAL = "estoki.filial-atual";

function lerPersistido(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null; // modo privado ou storage bloqueado: segue sem persistencia
  }
}

function gravarPersistido(chave: string, valor: string): void {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    /* idem: persistir e conveniencia, nao requisito */
  }
}

/** Primeiro id valido entre o persistido, o sugerido pelo banco e o primeiro da lista. */
function escolherId(
  ids: string[],
  persistido: string | null,
  sugerido?: string | null
): string | null {
  if (persistido && ids.includes(persistido)) return persistido;
  if (sugerido && ids.includes(sugerido)) return sugerido;
  return ids[0] ?? null;
}

// Exportado para testes: permite montar a arvore com um tenant fixo.
export const TenantContext = createContext<TenantContextValue | undefined>(undefined);
export type { TenantContextValue };

export function TenantProvider({ children }: { children: ReactNode }) {
  const tenantsQuery = useUserTenants();
  const tenants = useMemo(() => tenantsQuery.data ?? [], [tenantsQuery.data]);

  // Tenant que o banco considera atual. Erro aqui nao derruba a arvore: vira null.
  const tenantDoBanco = useQuery({
    queryKey: ["tenant-atual-rpc"],
    staleTime: 5 * 60_000,
    retry: 1,
    queryFn: async (): Promise<string | null> => {
      const { data, error } = await supabase.rpc("current_tenant_id" as never);
      if (error) {
        logger.error("Erro ao resolver o tenant atual (current_tenant_id)", error);
        return null;
      }
      return (data as string | null) ?? null;
    },
  });

  const [tenantAtual, setTenantAtual] = useState<string | null>(null);
  const [filialAtual, setFilial] = useState<string | null>(null);

  const idsTenants = tenants.map((t) => t.id).join("|");
  useEffect(() => {
    // Esperar a RPC liquidar nao e zelo: escolher antes dela fixaria o primeiro tenant da lista, e
    // a resposta do banco chegaria depois sem efeito nenhum (a reconciliacao so troca id invalido).
    if (tenantDoBanco.isLoading) return;
    const ids = idsTenants ? idsTenants.split("|") : [];
    setTenantAtual((atual) =>
      atual && ids.includes(atual)
        ? atual
        : escolherId(ids, lerPersistido(CHAVE_TENANT), tenantDoBanco.data)
    );
  }, [idsTenants, tenantDoBanco.data, tenantDoBanco.isLoading]);

  // Filiais do tenant: a RLS ja limita as linhas, o tenant entra na queryKey para a troca nao
  // servir o cache da unidade anterior.
  const filiaisQuery = useQuery({
    queryKey: ["filiais", tenantAtual],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<FilialResumo[]> => {
      const { data, error } = await supabase
        .from("armazens")
        .select("id, codigo, nome, ativo")
        .order("codigo", { ascending: true })
        .limit(500);
      if (error) throw error;
      return data ?? [];
    },
  });
  const filiais = useMemo(() => filiaisQuery.data ?? [], [filiaisQuery.data]);

  const idsFiliais = filiais.map((f) => f.id).join("|");
  useEffect(() => {
    const ids = idsFiliais ? idsFiliais.split("|") : [];
    setFilial((atual) =>
      atual && ids.includes(atual) ? atual : escolherId(ids, lerPersistido(CHAVE_FILIAL))
    );
  }, [idsFiliais]);

  const setTenant = useCallback((id: string) => {
    gravarPersistido(CHAVE_TENANT, id);
    setTenantAtual(id);
  }, []);

  const setFilialAtual = useCallback((id: string) => {
    gravarPersistido(CHAVE_FILIAL, id);
    setFilial(id);
  }, []);

  const valor = useMemo<TenantContextValue>(
    () => ({
      tenants,
      tenantAtual,
      setTenant,
      filiais,
      filialAtual,
      setFilialAtual,
      isLoading: tenantsQuery.isLoading || filiaisQuery.isLoading,
      error: (tenantsQuery.error as Error | null) ?? (filiaisQuery.error as Error | null) ?? null,
    }),
    [
      tenants,
      tenantAtual,
      setTenant,
      filiais,
      filialAtual,
      setFilialAtual,
      tenantsQuery.isLoading,
      tenantsQuery.error,
      filiaisQuery.isLoading,
      filiaisQuery.error,
    ]
  );

  return <TenantContext.Provider value={valor}>{children}</TenantContext.Provider>;
}

/** Lanca fora do Provider, como `useAuth`. */
export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error("useTenant precisa estar dentro de <TenantProvider>");
  return ctx;
}

/**
 * Filial atual para hooks de dado, SEM exigir o Provider: fora dele devolve `null` e a consulta
 * segue sem filtro de filial, como antes. Evita que um hook de lista derrube tela ou teste que
 * ainda nao monta o provider.
 */
/**
 * Tenant atual para hooks de dado, SEM exigir o Provider: fora dele devolve `null` e a consulta
 * segue sem filtro de tenant, como antes. Mesmo criterio de `useFilialAtual` — `useTenant`
 * lanca fora do Provider e derrubaria tela ou teste que ainda nao monta o provider.
 */
export function useTenantAtualId(): string | null {
  return useContext(TenantContext)?.tenantAtual ?? null;
}

export function useFilialAtual(): string | null {
  return useContext(TenantContext)?.filialAtual ?? null;
}
