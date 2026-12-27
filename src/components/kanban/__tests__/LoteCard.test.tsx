import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useState } from "react";
import { LoteCard } from "../LoteCard";

// F244: contar renders é o que prova o `memo` — `formatDistanceToNow` roda uma vez por render.
const contagemRender = vi.fn(() => "agora");
vi.mock("date-fns", async (importOriginal) => {
  const real = await importOriginal<typeof import("date-fns")>();
  return { ...real, formatDistanceToNow: () => contagemRender() };
});

const lote = {
  id: "11111111-1111-1111-1111-111111111111",
  numero_lote: "LOTE-1",
  status: "recebido",
  quantidade_atual: 10,
  quantidade_inicial: 10,
  fornecedor: null,
  nf_entrada: null,
  data_recebimento: "2026-12-01T00:00:00Z",
  data_validade: null,
  updated_at: "2026-12-01T00:00:00Z",
  produto: { nome: "Camiseta", sku: "CAM-1" },
};

describe("LoteCard (F244 — kanban de lotes)", () => {
  it("mostra o lote e entrega o próprio lote ao clique", () => {
    const onLoteClick = vi.fn();
    render(<LoteCard lote={lote} onLoteClick={onLoteClick} />);

    expect(screen.getByText("LOTE-1")).toBeInTheDocument();
    fireEvent.click(screen.getByText("LOTE-1"));
    expect(onLoteClick).toHaveBeenCalledWith(lote);
  });

  it("não re-renderiza quando o pai re-renderiza com o mesmo lote e o mesmo handler", () => {
    const onLoteClick = vi.fn();
    function Pai() {
      const [n, setN] = useState(0);
      return (
        <div>
          <button onClick={() => setN((v) => v + 1)}>redesenhar</button>
          <span>{n}</span>
          <LoteCard lote={lote} onLoteClick={onLoteClick} />
        </div>
      );
    }

    render(<Pai />);
    const rendersIniciais = contagemRender.mock.calls.length;
    expect(rendersIniciais).toBeGreaterThan(0);

    fireEvent.click(screen.getByText("redesenhar"));

    expect(screen.getByText("1")).toBeInTheDocument();
    expect(contagemRender.mock.calls.length).toBe(rendersIniciais);
  });

  it("o botão Ver detalhes abre os detalhes uma vez só (F231)", () => {
    const onLoteClick = vi.fn();
    render(<LoteCard lote={lote} onLoteClick={onLoteClick} />);

    const botao = screen.getByRole("button", { name: "Ver detalhes" });
    expect(botao).toHaveAttribute("type", "button");
    fireEvent.click(botao);
    // stopPropagation impede que o clique suba para o Card e dispare o handler duas vezes.
    expect(onLoteClick).toHaveBeenCalledTimes(1);
    expect(onLoteClick).toHaveBeenCalledWith(lote);
  });

  // F132: o selo "Divergente" comparava o SALDO com o inicial, entao todo lote que o
  // picking ja tinha consumido aparecia divergente.
  it("nao marca divergente um lote ja consumido pelo picking", () => {
    render(
      <LoteCard
        lote={{ ...lote, quantidade_inicial: 10, quantidade_atual: 3 }}
        onLoteClick={vi.fn()}
      />
    );

    expect(screen.queryByText("Divergente")).not.toBeInTheDocument();
  });

  it("marca divergente quando a contagem da conferencia difere do inicial", () => {
    render(
      <LoteCard
        lote={{ ...lote, quantidade_inicial: 10, quantidade_atual: 3, quantidade_conferida: 8 }}
        onLoteClick={vi.fn()}
      />
    );

    expect(screen.getByText("Divergente")).toBeInTheDocument();
  });

  it("nao marca divergente quando a contagem bate com o inicial", () => {
    render(
      <LoteCard
        lote={{ ...lote, quantidade_inicial: 10, quantidade_atual: 3, quantidade_conferida: 10 }}
        onLoteClick={vi.fn()}
      />
    );

    expect(screen.queryByText("Divergente")).not.toBeInTheDocument();
  });

  it("renderiza com a animação de layout desligada (coluna cheia)", () => {
    render(<LoteCard lote={lote} onLoteClick={vi.fn()} animarLayout={false} />);
    expect(screen.getByText("Camiseta")).toBeInTheDocument();
  });
});
