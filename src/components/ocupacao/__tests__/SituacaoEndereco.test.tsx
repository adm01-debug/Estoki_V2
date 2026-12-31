import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SituacaoEndereco } from "../SituacaoEndereco";

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (chave: string) => chave }) }));

const papel = { supervisor: true };
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ hasRole: () => papel.supervisor }) }));

const from = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...args: unknown[]) => from(...args) },
}));

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SituacaoEndereco posicaoId="p1" capacidadeKg={100} itens={[]} />
    </QueryClientProvider>
  );

describe("SituacaoEndereco", () => {
  beforeEach(() => {
    const consulta: Record<string, unknown> = {
      limit: () => Promise.resolve({ data: [], error: null }),
    };
    for (const metodo of ["select", "eq", "not", "order"]) consulta[metodo] = () => consulta;
    from.mockReset().mockReturnValue(consulta);
  });

  it("diz ao supervisor que o endereço nunca foi contado", async () => {
    papel.supervisor = true;
    renderizar();
    expect(await screen.findByText("endereco.nuncaContado")).toBeInTheDocument();
  });

  it("não afirma nada sobre contagem a quem não pode ler contagens", () => {
    papel.supervisor = false;
    renderizar();
    expect(screen.queryByText("endereco.ultimaContagem")).not.toBeInTheDocument();
    expect(from).not.toHaveBeenCalled();
  });
});
