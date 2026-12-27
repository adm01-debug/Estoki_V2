import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const hook = vi.hoisted(() => ({
  ciclos: [] as { id: string; status: string }[],
  iniciarCiclo: vi.fn(),
  getContagensCiclo: vi.fn(),
  refetch: vi.fn(),
}));

vi.mock("@/hooks/useInventarioCiclico", () => ({ useInventarioCiclico: () => hook }));
vi.mock("@/hooks/use-toast", () => {
  const toast = vi.fn();
  return { useToast: () => ({ toast }) };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ role: "supervisor" }) }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import InventarioCicloDetalhe from "../InventarioCicloDetalhe";

const abrir = (status: string) => {
  hook.ciclos = [{ id: "c1", status }];
  render(
    <MemoryRouter initialEntries={["/inventario/c1"]}>
      <Routes>
        <Route path="/inventario/:id" element={<InventarioCicloDetalhe />} />
      </Routes>
    </MemoryRouter>
  );
};
const GERAR = { name: "inventarioCiclico.gerar.botao" };

describe("InventarioCicloDetalhe", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hook.getContagensCiclo.mockResolvedValue([]);
    hook.iniciarCiclo.mockResolvedValue(true);
  });

  it("ciclo aberto sem contagem: o botao gera e a lista aparece com endereco e produto", async () => {
    abrir("em_andamento");
    const botao = await screen.findByRole("button", GERAR);
    hook.getContagensCiclo.mockResolvedValue([
      {
        id: "k1",
        ciclo_id: "c1",
        posicao_id: "p1",
        posicao_codigo: "A-01-02",
        produto_id: "x",
        produto_nome: "Caneca",
        numero_lote: "L-9",
        quantidade_sistema: 10,
        status: "pendente",
      },
      {
        id: "k2",
        ciclo_id: "c1",
        posicao_id: "p2",
        posicao_codigo: "A-01-03",
        quantidade_sistema: 0,
        status: "pendente",
      },
    ]);
    fireEvent.click(botao);
    expect(await screen.findByText(/Caneca/)).toHaveTextContent("A-01-02");
    expect(screen.getByText(/inventarioCiclico.enderecoVazio/)).toHaveTextContent("A-01-03");
    expect(hook.iniciarCiclo).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", GERAR)).toBeNull();
  });

  it("clique duplo nao chama duas vezes", async () => {
    hook.iniciarCiclo.mockReturnValue(new Promise(() => {}));
    abrir("em_andamento");
    const botao = await screen.findByRole("button", GERAR);
    fireEvent.click(botao);
    await waitFor(() => expect(botao).toBeDisabled());
    fireEvent.click(botao);
    expect(hook.iniciarCiclo).toHaveBeenCalledTimes(1);
  });

  it("ciclo encerrado nao gera", async () => {
    abrir("cancelado");
    expect(await screen.findByText("inventarioCiclico.gerar.vazio")).toBeInTheDocument();
    expect(screen.queryByRole("button", GERAR)).toBeNull();
  });
});
