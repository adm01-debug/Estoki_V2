import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const rpc = vi.fn();
const toastErro = vi.fn();
const toastOk = vi.fn();
const TAREFA = {
  id: "t1",
  status: "em_andamento",
  quantidade: 32,
  zona: "A",
  produto: { nome: "Caneca" },
  posicao_origem: { codigo: "DOCA-1" },
  posicao_destino: { codigo: "A-01" },
};

vi.mock("sonner", () => ({
  toast: {
    error: (...a: unknown[]) => toastErro(...a),
    success: (...a: unknown[]) => toastOk(...a),
  },
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => ({ limit: () => Promise.resolve({ data: [TAREFA], error: null }) }),
        }),
      }),
      update: () => ({
        eq: () => ({ select: () => Promise.resolve({ data: [{ id: "t1" }], error: null }) }),
      }),
    }),
  },
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "operador-1" } }) }));
vi.mock("@/contexts/TenantContext", () => ({ useFilialAtual: () => null }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import PutawayPage from "@/pages/putaway/PutawayPage";

async function guardar(quantidade: string) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <PutawayPage />
    </QueryClientProvider>
  );
  fireEvent.click(await screen.findByRole("button", { name: /Iniciar/ }));
  fireEvent.change(await screen.findByLabelText("Confirmar Local (Scan)"), {
    target: { value: "A-01" },
  });
  fireEvent.change(screen.getByLabelText("Quantidade Armazenada"), {
    target: { value: quantidade },
  });
  fireEvent.click(screen.getByRole("button", { name: /Finalizar Armazenamento/ }));
}

describe("PutawayPage: concluir a armazenagem", () => {
  beforeEach(() => {
    rpc.mockReset();
    toastErro.mockReset();
    toastOk.mockReset();
  });

  it("recusada pelo banco: mostra o motivo e o que fazer, e a tarefa fica aberta", async () => {
    rpc.mockResolvedValue({
      data: null,
      error: Object.assign(new Error("Estoque insuficiente na origem"), {
        hint: "Confira o recebimento lendo essa posição.",
      }),
    });
    await guardar("32");
    await waitFor(() => expect(toastErro).toHaveBeenCalledTimes(1));
    expect(toastErro.mock.calls[0][1].description).toBe(
      "Estoque insuficiente na origem. Confira o recebimento lendo essa posição."
    );
    expect(toastOk).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Finalizar Armazenamento/ })).toBeInTheDocument();
  });

  it("gravada: avisa e volta para a lista", async () => {
    rpc.mockResolvedValue({ data: "t1", error: null });
    await guardar("32");
    await waitFor(() => expect(toastOk).toHaveBeenCalledWith("Armazenamento concluído!"));
    expect(screen.queryByRole("button", { name: /Finalizar Armazenamento/ })).toBeNull();
  });

  it("quantidade quebrada nem chega ao banco", async () => {
    await guardar("2.5");
    await waitFor(() => expect(toastErro).toHaveBeenCalledWith("Quantidade inválida"));
    expect(rpc).not.toHaveBeenCalled();
  });
});
