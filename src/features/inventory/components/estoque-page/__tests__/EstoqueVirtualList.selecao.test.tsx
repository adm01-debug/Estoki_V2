import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { EstoqueVirtualList } from "../EstoqueVirtualList";
import type { PosicaoEstoque } from "@/types/inventory";

// A lista é uma virtual list (jsdom não tem layout → 0 alturas). Fixamos a virtualização
// para que todas as linhas do teste existam no DOM.
vi.mock("@tanstack/react-virtual", () => ({
  useVirtualizer: ({ count, estimateSize }: { count: number; estimateSize: () => number }) => {
    const size = estimateSize();
    const items = Array.from({ length: count }, (_, index) => ({
      key: index,
      index,
      size,
      start: index * size,
    }));
    return {
      getTotalSize: () => count * size,
      getVirtualItems: () => items,
    };
  },
}));

function posicao(over: Partial<PosicaoEstoque>): PosicaoEstoque {
  return {
    id: over.codigo ?? "p",
    codigo: "P-1",
    tipo: "box",
    status: "ocupado",
    ...over,
  } as PosicaoEstoque;
}

const POSICOES = [
  posicao({ id: "a", codigo: "A-01", saldos: [{ quantidade: 3 } as never] }),
  posicao({ id: "b", codigo: "A-02" }),
];

describe("EstoqueVirtualList — seleção em massa", () => {
  it("mostra o identificador da posição formatado, sem placeholder literal", () => {
    render(<EstoqueVirtualList positions={POSICOES} onSelect={() => {}} />);

    expect(screen.getByText("Posição A-01")).toBeInTheDocument();
    expect(screen.getByText("1 itens")).toBeInTheDocument();
    expect(screen.queryByText(/\$\{/)).not.toBeInTheDocument();
  });

  it("sem onToggleSelection não renderiza a caixa de seleção", () => {
    render(<EstoqueVirtualList positions={POSICOES} onSelect={() => {}} />);

    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("a caixa alterna a seleção sem abrir os detalhes da posição", () => {
    const onSelect = vi.fn();
    const onToggleSelection = vi.fn();
    render(
      <EstoqueVirtualList
        positions={POSICOES}
        onSelect={onSelect}
        selectedIds={["b"]}
        onToggleSelection={onToggleSelection}
      />
    );

    const caixas = screen.getAllByRole("checkbox");
    expect(caixas).toHaveLength(2);
    expect(caixas[1]).toHaveAttribute("aria-checked", "true");
    expect(caixas[0]).toHaveAttribute("aria-checked", "false");

    fireEvent.click(caixas[0]);

    expect(onToggleSelection).toHaveBeenCalledWith("a");
    expect(onSelect).not.toHaveBeenCalled();
  });
});
