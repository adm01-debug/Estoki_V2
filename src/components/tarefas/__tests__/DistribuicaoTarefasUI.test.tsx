import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import { AtribuirOperadorSelect } from "../AtribuirOperadorSelect";
import { DistribuirAutomaticoDialog } from "../DistribuirAutomaticoDialog";

// O Radix Select usa a Pointer Events API, que o jsdom nao implementa.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.setPointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

beforeAll(async () => {
  await i18n.changeLanguage("pt-BR");
});

describe("DistribuirAutomaticoDialog", () => {
  it("mostra quantas pendentes sem operador e envia o limite digitado", async () => {
    const onDistribuir = vi.fn().mockResolvedValue(true);
    const onOpenChange = vi.fn();
    render(
      <DistribuirAutomaticoDialog
        open
        onOpenChange={onOpenChange}
        semOperador={7}
        distribuindo={false}
        onDistribuir={onDistribuir}
      />
    );
    expect(
      screen.getByText("7 tarefas pendentes sem operador na lista atual.")
    ).toBeInTheDocument();
    const campo = screen.getByLabelText("Quantidade máxima de tarefas");
    await userEvent.clear(campo);
    await userEvent.type(campo, "6");
    await userEvent.click(screen.getByRole("button", { name: "Distribuir" }));
    await waitFor(() => expect(onDistribuir).toHaveBeenCalledWith(6));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("bloqueia limite fora de 1..50 e o caso sem tarefas", async () => {
    const onDistribuir = vi.fn();
    const { rerender } = render(
      <DistribuirAutomaticoDialog
        open
        onOpenChange={vi.fn()}
        semOperador={3}
        distribuindo={false}
        onDistribuir={onDistribuir}
      />
    );
    const campo = screen.getByLabelText("Quantidade máxima de tarefas");
    await userEvent.clear(campo);
    await userEvent.type(campo, "51");
    expect(screen.getByRole("button", { name: "Distribuir" })).toBeDisabled();

    rerender(
      <DistribuirAutomaticoDialog
        open
        onOpenChange={vi.fn()}
        semOperador={0}
        distribuindo={false}
        onDistribuir={onDistribuir}
      />
    );
    expect(
      screen.getByText("Nenhuma tarefa pendente sem operador na lista atual.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Distribuir" })).toBeDisabled();
    expect(onDistribuir).not.toHaveBeenCalled();
  });
});

describe("AtribuirOperadorSelect", () => {
  const base = {
    tarefaId: "t-1",
    operadorAtualId: null,
    operadores: [{ id: "op-1", nome: "Ana", carga: 2 }],
    carregando: false,
    erro: false,
    atribuindo: false,
    onAtribuir: vi.fn(),
    onRecarregar: vi.fn(),
  };

  it("estado de carregamento", () => {
    render(<AtribuirOperadorSelect {...base} carregando />);
    expect(screen.getByText("Carregando operadores...")).toBeInTheDocument();
  });

  it("estado de erro oferece nova tentativa", async () => {
    const onRecarregar = vi.fn();
    render(<AtribuirOperadorSelect {...base} erro onRecarregar={onRecarregar} />);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onRecarregar).toHaveBeenCalled();
  });

  it("estado vazio quando não há operadores", () => {
    render(<AtribuirOperadorSelect {...base} operadores={[]} />);
    expect(screen.getByText("Nenhum operador cadastrado neste tenant.")).toBeInTheDocument();
  });

  it("escolher um operador chama onAtribuir com tarefa e operador", async () => {
    const onAtribuir = vi.fn();
    render(<AtribuirOperadorSelect {...base} onAtribuir={onAtribuir} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Atribuir tarefa a um operador" }));
    await userEvent.click(await screen.findByRole("option", { name: "Ana (2 em aberto)" }));
    expect(onAtribuir).toHaveBeenCalledWith("t-1", "op-1");
  });
});
