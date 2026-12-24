import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/hooks/usePosicoes", () => ({
  usePosicoes: () => ({
    posicoes: [
      {
        id: "p1",
        codigo: "A-01",
        status: "livre",
        ocupacao: 0,
        capacidade: 10,
        corredor: "A",
        prateleira: "1",
      },
    ],
    isLoading: false,
    updatePosicao: { mutateAsync: vi.fn(), isPending: false },
    deletePosicao: { mutateAsync: vi.fn(), isPending: false },
  }),
}));

import Posicoes from "../Posicoes";

describe("F157: selecao em massa pelo proprio checkbox", () => {
  it("marcar o checkbox seleciona a posicao sem depender de clique no wrapper", () => {
    render(
      <MemoryRouter>
        <Posicoes />
      </MemoryRouter>
    );

    const caixa = screen.getByRole("checkbox", { name: /selecionar posicao/i }) as HTMLInputElement;
    expect(caixa.checked).toBe(false);

    fireEvent.click(caixa);

    expect(caixa.checked).toBe(true);
    expect(screen.getByText(/1 selecionado/i)).toBeInTheDocument();
  });
});
