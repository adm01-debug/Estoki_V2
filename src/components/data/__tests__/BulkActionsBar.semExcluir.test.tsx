import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BulkActionsBar } from "../BulkActionsBar";

describe("BulkActionsBar — so separar e etiquetar", () => {
  const montar = (props: Partial<React.ComponentProps<typeof BulkActionsBar>> = {}) =>
    render(
      <BulkActionsBar
        selectedCount={3}
        isProcessing={false}
        progress={0}
        onClear={() => {}}
        customActions={[{ label: "Separar", onClick: () => {} }]}
        {...props}
      />
    );

  it("some quando nenhum item esta selecionado", () => {
    const { container } = montar({ selectedCount: 0 });
    expect(container).toBeEmptyDOMElement();
  });

  it("mostra a acao de separar e nao oferece excluir nem duplicar", () => {
    montar();
    expect(screen.getByText("3 selecionados")).toBeInTheDocument();
    expect(screen.getByText("Separar")).toBeInTheDocument();
    expect(screen.queryByText("Excluir")).not.toBeInTheDocument();
    expect(screen.queryByText("Duplicar")).not.toBeInTheDocument();
  });

  it("segue as acoes extras ligadas a separar e etiquetar e dispara o clique", () => {
    const separar = vi.fn();
    const etiquetar = vi.fn();
    montar({
      customActions: [
        { label: "Separar em lote", onClick: separar },
        { label: "Etiquetar em lote", onClick: etiquetar },
      ],
    });
    fireEvent.click(screen.getByText("Separar em lote"));
    fireEvent.click(screen.getByText("Etiquetar em lote"));
    expect(separar).toHaveBeenCalledTimes(1);
    expect(etiquetar).toHaveBeenCalledTimes(1);
  });

  it("acao marcada como destrutiva nao aparece", () => {
    montar({
      customActions: [
        { label: "Separar em lote", onClick: () => {} },
        { label: "Cancelar em lote", onClick: () => {}, variant: "destructive" },
      ],
    });
    expect(screen.queryByText("Cancelar em lote")).not.toBeInTheDocument();
  });
});
