import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const hook = vi.hoisted(() => ({
  ciclos: [] as { id: string; status: string }[],
  iniciarCiclo: vi.fn(),
  getContagensCiclo: vi.fn(),
  registrarContagem: vi.fn(),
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

  it("divergencia pode ser contada de novo, e so grava ao salvar", async () => {
    const divergente = {
      id: "k1",
      ciclo_id: "c1",
      posicao_id: "p1",
      posicao_codigo: "A-01-02",
      produto_id: "x",
      produto_nome: "Caneca",
      lote_id: "l9",
      quantidade_sistema: 100,
      quantidade_contada: 94,
      status: "divergencia",
    };
    hook.getContagensCiclo.mockResolvedValue([divergente]);
    hook.registrarContagem.mockResolvedValue(true);
    abrir("em_andamento");
    fireEvent.click(await screen.findByRole("button", { name: "inventarioCiclico.contarDeNovo" }));
    expect(hook.registrarContagem).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Contado"), { target: { value: "100" } });
    hook.getContagensCiclo.mockResolvedValue([
      { ...divergente, quantidade_contada: 100, status: "concluido" },
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(hook.registrarContagem).toHaveBeenCalledWith("c1", "p1", 100, undefined, {
        produtoId: "x",
        loteId: "l9",
      })
    );
    await waitFor(() => expect(screen.queryByRole("button", { name: "Salvar" })).toBeNull());
  });

  it("contagem cega esconde o saldo do sistema e continua ligada ao reabrir", async () => {
    localStorage.clear();
    hook.getContagensCiclo.mockResolvedValue([
      { id: "k1", ciclo_id: "c1", posicao_id: "p1", quantidade_sistema: 37, status: "pendente" },
    ]);
    abrir("em_andamento");
    expect(await screen.findByText(/37 un\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "inventarioCiclico.contagemCega" }));
    expect(screen.queryByText(/37/)).toBeNull();
    expect(screen.getByLabelText("Contado")).toBeInTheDocument();

    cleanup();
    abrir("em_andamento");
    expect(await screen.findByLabelText("Contado")).toBeInTheDocument();
    expect(screen.queryByText(/37/)).toBeNull();
    localStorage.clear();
  });

  it("ciclo encerrado nao gera", async () => {
    abrir("cancelado");
    expect(await screen.findByText("inventarioCiclico.gerar.vazio")).toBeInTheDocument();
    expect(screen.queryByRole("button", GERAR)).toBeNull();
  });
});
