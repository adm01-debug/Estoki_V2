import { describe, it, expect, beforeAll, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { ProximoItemFila } from "../ProximoItemFila";

describe("ProximoItemFila (U-137/U-138)", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  it("oferece o proximo item como acao principal e a lista como secundaria", async () => {
    const onProximo = vi.fn();
    const onVoltarLista = vi.fn();
    render(
      <ProximoItemFila
        descricaoProximo="A-01-02 · Camiseta"
        onProximo={onProximo}
        onVoltarLista={onVoltarLista}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: /A-01-02 · Camiseta/ }));
    expect(onProximo).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("button", { name: "Voltar para a lista" }));
    expect(onVoltarLista).toHaveBeenCalledTimes(1);
  });

  it("com fila vazia mostra so o retorno a lista", () => {
    render(<ProximoItemFila descricaoProximo={null} onProximo={vi.fn()} onVoltarLista={vi.fn()} />);

    expect(screen.getByText("A fila está vazia — nenhum item pendente.")).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
