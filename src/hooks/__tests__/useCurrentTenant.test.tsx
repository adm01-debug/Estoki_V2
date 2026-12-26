import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { ReactNode } from "react";
import { useUserTenants } from "../useCurrentTenant";

const tenant = { id: "t-1", nome: "Um", slug: "um", plano: "free" };
// O que a RLS entrega a um admin: o proprio vinculo e o dos outros membros.
const vinculos = [
  { user_id: "eu", papel: "owner", tenants: tenant },
  { user_id: "colega", papel: "member", tenants: tenant },
];

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "eu" } } } }) },
    from: () => {
      let linhas = vinculos;
      const builder = {
        select: () => builder,
        eq: (_coluna: string, valor: string) => {
          linhas = linhas.filter((v) => v.user_id === valor);
          return builder;
        },
        order: () => builder,
        limit: async () => ({ data: linhas, error: null }),
      };
      return builder;
    },
  },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

describe("useUserTenants", () => {
  it("lista so os vinculos do proprio usuario, sem repetir a empresa por membro", async () => {
    const { result } = renderHook(() => useUserTenants(), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data).toEqual([{ ...tenant, papel: "owner" }]);
  });
});
