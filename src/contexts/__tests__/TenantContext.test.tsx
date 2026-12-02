import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor, act } from "@testing-library/react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { TenantProvider, useTenant, useFilialAtual } from "../TenantContext";

type Linha = Record<string, unknown>;

const estado = vi.hoisted(() => ({
  armazens: [] as Linha[],
  tenants: [] as Linha[],
  rpc: { data: null as string | null, error: null as { message: string } | null },
}));

// `armazens` responde no `.limit(500)`, que e o fim da cadeia da consulta do provider.
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => {
      const builder: Record<string, unknown> = {};
      builder.select = () => builder;
      builder.order = () => builder;
      builder.limit = () => Promise.resolve({ data: estado.armazens, error: null });
      return builder;
    },
    rpc: () => Promise.resolve(estado.rpc),
  },
}));

vi.mock("@/hooks/useCurrentTenant", () => ({
  useUserTenants: () => ({ data: estado.tenants, isLoading: false, error: null }),
}));

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <TenantProvider>{children}</TenantProvider>
    </QueryClientProvider>
  );
};

const FILIAIS = [
  { id: "arm-01", codigo: "ARM-01", nome: "CD Principal", ativo: true },
  { id: "arm-02", codigo: "ARM-02", nome: "CD Sul", ativo: true },
];

beforeEach(() => {
  localStorage.clear();
  estado.armazens = [...FILIAIS];
  estado.tenants = [{ id: "t-1", nome: "Um", slug: "default", plano: "free", papel: "owner" }];
  estado.rpc = { data: "t-1", error: null };
});

describe("TenantContext", () => {
  it("cai na primeira filial quando nada foi persistido", async () => {
    const { result } = renderHook(() => useTenant(), { wrapper });
    await waitFor(() => expect(result.current.filiais).toHaveLength(2));
    expect(result.current.filialAtual).toBe("arm-01");
  });

  it("troca de filial persiste e volta do localStorage", async () => {
    const primeira = renderHook(() => useTenant(), { wrapper });
    await waitFor(() => expect(primeira.result.current.filialAtual).toBe("arm-01"));
    act(() => primeira.result.current.setFilialAtual("arm-02"));
    expect(primeira.result.current.filialAtual).toBe("arm-02");
    expect(localStorage.getItem("estoki.filial-atual")).toBe("arm-02");

    primeira.unmount();
    const segunda = renderHook(() => useTenant(), { wrapper });
    await waitFor(() => expect(segunda.result.current.filialAtual).toBe("arm-02"));
  });

  it("id persistido que saiu da lista cai na primeira filial, nao trava a tela", async () => {
    localStorage.setItem("estoki.filial-atual", "arm-99");
    const { result } = renderHook(() => useTenant(), { wrapper });
    await waitFor(() => expect(result.current.filiais).toHaveLength(2));
    expect(result.current.filialAtual).toBe("arm-01");
  });

  it("lista vazia de filiais nao quebra a arvore", async () => {
    estado.armazens = [];
    const { result } = renderHook(() => useTenant(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.filiais).toEqual([]);
    expect(result.current.filialAtual).toBeNull();
  });

  it("tenant vem da RPC current_tenant_id quando ela esta na lista", async () => {
    estado.tenants = [
      { id: "t-9", nome: "Nove", slug: "nove", plano: "free", papel: "member" },
      { id: "t-1", nome: "Um", slug: "default", plano: "free", papel: "owner" },
    ];
    estado.rpc = { data: "t-1", error: null };
    const { result } = renderHook(() => useTenant(), { wrapper });
    // Sem a RPC, o default seria "t-9" (primeiro da lista).
    await waitFor(() => expect(result.current.tenantAtual).toBe("t-1"));
  });

  it("erro na RPC nao deixa o usuario sem tenant: cai no primeiro da lista", async () => {
    estado.rpc = { data: null, error: { message: "boom" } };
    const { result } = renderHook(() => useTenant(), { wrapper });
    await waitFor(() => expect(result.current.tenantAtual).toBe("t-1"));
  });

  it("useFilialAtual devolve null fora do Provider, sem lancar", () => {
    const { result } = renderHook(() => useFilialAtual());
    expect(result.current).toBeNull();
  });

  it("useTenant lanca fora do Provider", () => {
    expect(() => renderHook(() => useTenant())).toThrow(/TenantProvider/);
  });
});
