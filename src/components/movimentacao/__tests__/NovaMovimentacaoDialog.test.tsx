import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NovaMovimentacaoDialog } from "../NovaMovimentacaoDialog";

// O Dialog do radix mede o conteudo ao abrir; jsdom nao tem ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

// O seletor real busca produtos no Supabase; aqui so precisa devolver um id.
vi.mock("@/components/common/ProdutoSearchSelect", () => ({
  ProdutoSearchSelect: ({ onChange }: { onChange: (id: string) => void }) => (
    <button type="button" data-testid="escolher-produto" onClick={() => onChange("prod-1")} />
  ),
}));

const montar = (onRegistrar = vi.fn(async () => true)) => {
  const onOpenChange = vi.fn();
  render(<NovaMovimentacaoDialog open onOpenChange={onOpenChange} onRegistrar={onRegistrar} />);
  return { onRegistrar, onOpenChange };
};

const campo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`campo ausente: ${id}`);
  return el;
};

const preencher = (valores: { origem?: string; destino: string; qtd: string; desc: string }) => {
  fireEvent.click(screen.getByTestId("escolher-produto"));
  if (valores.origem !== undefined) {
    fireEvent.change(campo("localizacao_origem"), { target: { value: valores.origem } });
  }
  fireEvent.change(campo("localizacao"), { target: { value: valores.destino } });
  fireEvent.change(campo("quantidade"), { target: { value: valores.qtd } });
  fireEvent.change(campo("descricao"), { target: { value: valores.desc } });
};

describe("NovaMovimentacaoDialog", () => {
  it("nao registra quando o formulario esta vazio", async () => {
    const { onRegistrar } = montar();
    fireEvent.click(screen.getByRole("button", { name: /registrar|salvar/i }));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    expect(onRegistrar).not.toHaveBeenCalled();
  });

  it("registra a alocacao com produto, origem, destino, quantidade e descricao", async () => {
    const { onRegistrar, onOpenChange } = montar();
    preencher({ origem: "PP1-S01-N1", destino: "PP2-S03-N2", qtd: "7", desc: "Alocacao manual" });
    fireEvent.click(screen.getByRole("button", { name: /registrar|salvar/i }));

    await waitFor(() => expect(onRegistrar).toHaveBeenCalledTimes(1));
    expect(onRegistrar).toHaveBeenCalledWith({
      tipo: "armazenamento",
      produto_id: "prod-1",
      quantidade: 7,
      localizacao: "PP2-S03-N2",
      localizacao_origem: "PP1-S01-N1",
      descricao: "Alocacao manual",
    });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it("nao exige origem em tipo que nao e remanejamento", async () => {
    const { onRegistrar } = montar();
    fireEvent.click(screen.getByRole("radio", { name: /separa/i }));
    preencher({ destino: "DOCA-1", qtd: "2", desc: "Separacao manual" });
    fireEvent.click(screen.getByRole("button", { name: /registrar|salvar/i }));

    await waitFor(() => expect(onRegistrar).toHaveBeenCalledTimes(1));
    expect(onRegistrar.mock.calls[0][0]).toMatchObject({
      tipo: "separacao",
      localizacao_origem: undefined,
    });
  });
});
