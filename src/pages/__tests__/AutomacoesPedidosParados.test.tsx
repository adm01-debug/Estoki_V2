import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import Automacoes from "../Automacoes";

const { invokeFn, toastErro, toastSucesso, toastInfo } = vi.hoisted(() => ({
  invokeFn: vi.fn(),
  toastErro: vi.fn(),
  toastSucesso: vi.fn(),
  toastInfo: vi.fn(),
}));

vi.mock("@/lib/edge/invoke", async (original) => ({
  ...(await original<typeof import("@/lib/edge/invoke")>()),
  invokeFn,
}));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ role: "supervisor", user: { id: "u-1" }, hasRole: () => true }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));
vi.mock("sonner", () => ({
  toast: { error: toastErro, success: toastSucesso, info: toastInfo },
}));

let queryClient: QueryClient;
const renderizar = () => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <Automacoes />
    </QueryClientProvider>
  );
};

const executar = () => {
  const card = screen.getByText("Alerta de pedidos parados").closest(".glass-card") as HTMLElement;
  fireEvent.click(card.querySelector("button") as HTMLButtonElement);
};

const resposta = (extra: Record<string, number>) => ({
  success: true,
  horas_limite: 24,
  pedidos_parados: 3,
  alertas_criados: 3,
  ja_alertados: 0,
  ...extra,
});

describe("Automações — alerta de pedidos parados", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await i18n.changeLanguage("pt-BR");
  });

  it("dispara a edge com o limite digitado, avisa o resultado e recarrega os alertas", async () => {
    invokeFn.mockResolvedValue(resposta({ horas_limite: 48 }));
    renderizar();
    const invalidar = vi.spyOn(queryClient, "invalidateQueries");

    fireEvent.change(screen.getByLabelText("Limite (horas)"), { target: { value: "48" } });
    executar();

    await waitFor(() =>
      expect(invokeFn).toHaveBeenCalledWith("alert-pending-orders", { hours_threshold: 48 })
    );
    await waitFor(() =>
      expect(toastSucesso).toHaveBeenCalledWith(
        "3 alertas de pedido parado criados",
        expect.objectContaining({ description: expect.stringContaining("acima de 48h: 3") })
      )
    );
    expect(invalidar).toHaveBeenCalledWith({ queryKey: ["alertas_historico"] });
  });

  it("mostra o estado vazio quando nenhum pedido está parado", async () => {
    invokeFn.mockResolvedValue(resposta({ pedidos_parados: 0, alertas_criados: 0 }));
    renderizar();
    executar();
    await waitFor(() =>
      expect(toastInfo).toHaveBeenCalledWith("Nenhum pedido parado há mais de 24h")
    );
  });

  it("avisa que os pedidos já tinham alerta aberto (dedupe)", async () => {
    invokeFn.mockResolvedValue(resposta({ alertas_criados: 0, ja_alertados: 3 }));
    renderizar();
    executar();
    await waitFor(() =>
      expect(toastInfo).toHaveBeenCalledWith("Os 3 pedidos parados já tinham alerta aberto")
    );
  });

  it("recusa limite fora de 1..720 sem chamar a edge", async () => {
    renderizar();
    fireEvent.change(screen.getByLabelText("Limite (horas)"), { target: { value: "800" } });
    executar();
    await waitFor(() =>
      expect(toastErro).toHaveBeenCalledWith("Informe um limite inteiro entre 1 e 720 horas")
    );
    expect(invokeFn).not.toHaveBeenCalled();
  });

  it("mostra o erro da edge em toast", async () => {
    invokeFn.mockRejectedValue(new Error("falhou"));
    renderizar();
    executar();
    await waitFor(() =>
      expect(toastErro).toHaveBeenCalledWith(
        "Não foi possível verificar os pedidos parados",
        expect.objectContaining({ description: "falhou" })
      )
    );
  });
});
