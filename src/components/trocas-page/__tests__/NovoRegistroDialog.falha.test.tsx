// O dialogo fechava e limpava os 8 campos logo depois de `await onSave(...)`, sem olhar o
// retorno: quando a gravacao falhava (RLS, rede), o operador perdia tudo o que digitou e
// nao havia registro nenhum no banco.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { NovoRegistroDialog } from "../NovoRegistroDialog";

const preencher = async (usuario: ReturnType<typeof userEvent.setup>) => {
  await usuario.click(screen.getByRole("button", { name: /Novo Registro/i }));
  await usuario.type(screen.getByLabelText(/Pedido/i), "PED-1");
  await usuario.type(screen.getByLabelText(/Cliente/i), "ACME");
  await usuario.type(screen.getByLabelText(/^Produto/i), "Caneta");
  await usuario.type(screen.getByLabelText(/Quantidade/i), "3");
  await usuario.click(screen.getByRole("button", { name: /^Registrar$/i }));
};

describe("NovoRegistroDialog — gravacao que falha", () => {
  it("mantem o dialogo aberto e os campos quando onSave devolve null", async () => {
    const usuario = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(null);
    render(<NovoRegistroDialog onSave={onSave} saving={false} />);

    await preencher(usuario);

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(screen.getByLabelText(/Pedido/i)).toHaveValue("PED-1");
    expect(screen.getByLabelText(/Cliente/i)).toHaveValue("ACME");
  });

  it("fecha e limpa os campos quando onSave devolve o registro gravado", async () => {
    const usuario = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue({ id: "td-1" });
    render(<NovoRegistroDialog onSave={onSave} saving={false} />);

    await preencher(usuario);

    await waitFor(() => expect(screen.queryByLabelText(/Pedido/i)).toBeNull());
  });
});

// F296: `valor_unitario` era limpo no reset mas nunca entrava no input do `onSave`;
// o hook calcula `valor_total = valor_unitario * quantidade` e gravava undefined,
// deixando os KPIs de valor em R$ 0,00.
describe("NovoRegistroDialog — F296 valor unitario e obrigatorios", () => {
  it("envia valor_unitario e valor_total derivados do campo de valor", async () => {
    const usuario = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(null);
    render(<NovoRegistroDialog onSave={onSave} saving={false} />);

    await usuario.click(screen.getByRole("button", { name: /Novo Registro/i }));
    await usuario.type(screen.getByLabelText(/Pedido/i), "PED-1");
    await usuario.type(screen.getByLabelText(/Cliente/i), "ACME");
    await usuario.type(screen.getByLabelText(/^Produto/i), "Caneta");
    await usuario.type(screen.getByLabelText(/Quantidade/i), "3");
    await usuario.type(screen.getByLabelText(/valorUnitario|Valor unit/i), "2.5");
    await usuario.click(screen.getByRole("button", { name: /^Registrar$/i }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0]).toMatchObject({ quantidade: 3, valor_unitario: 2.5 });
  });

  it("nao chama onSave quando o pedido esta vazio", async () => {
    const usuario = userEvent.setup();
    const onSave = vi.fn();
    render(<NovoRegistroDialog onSave={onSave} saving={false} />);

    await usuario.click(screen.getByRole("button", { name: /Novo Registro/i }));
    await usuario.type(screen.getByLabelText(/Cliente/i), "ACME");
    await usuario.type(screen.getByLabelText(/^Produto/i), "Caneta");
    await usuario.type(screen.getByLabelText(/Quantidade/i), "1");
    await usuario.click(screen.getByRole("button", { name: /^Registrar$/i }));

    expect(onSave).not.toHaveBeenCalled();
  });
});
