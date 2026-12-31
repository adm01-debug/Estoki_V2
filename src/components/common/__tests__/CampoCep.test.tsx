import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { CampoCep } from "../CampoCep";

function Tela({ endereco = "" }: { endereco?: string }) {
  const [form, setForm] = useState({ endereco, cidade: "", estado: "", cep: "" });
  return (
    <>
      <CampoCep rotulo="CEP" form={form} setForm={setForm} />
      <output>{`${form.endereco}|${form.cidade}|${form.estado}|${form.cep}`}</output>
    </>
  );
}

const responder = (corpo: unknown) =>
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: () => Promise.resolve(corpo) }));
const digitar = (value: string) =>
  fireEvent.change(screen.getByLabelText("CEP"), { target: { value } });
const PAULISTA = {
  logradouro: "Avenida Paulista",
  bairro: "Bela Vista",
  localidade: "São Paulo",
  uf: "SP",
};

afterEach(() => vi.unstubAllGlobals());

describe("CampoCep", () => {
  it("só consulta com o CEP completo e preenche rua, cidade e UF", async () => {
    responder(PAULISTA);
    render(<Tela />);
    digitar("0131010");
    expect(fetch).not.toHaveBeenCalled();
    digitar("01310100");
    expect(
      await screen.findByText("Avenida Paulista, Bela Vista|São Paulo|SP|01310-100")
    ).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("não apaga a rua que a pessoa já escreveu", async () => {
    responder(PAULISTA);
    render(<Tela endereco="Av. Paulista, 1000" />);
    digitar("01310100");
    expect(
      await screen.findByText("Av. Paulista, 1000|São Paulo|SP|01310-100")
    ).toBeInTheDocument();
  });

  it("CEP inexistente avisa e mantém o que foi digitado", async () => {
    responder({ erro: true });
    render(<Tela />);
    digitar("99999999");
    expect(await screen.findByText(/cep.naoEncontrado|não encontrado/)).toBeInTheDocument();
    expect(screen.getByText("|||99999-999")).toBeInTheDocument();
  });

  it("resposta atrasada de um CEP já trocado não entra no cadastro", async () => {
    let soltar: (v: unknown) => void = () => {};
    vi.stubGlobal("fetch", vi.fn().mockReturnValueOnce(new Promise((r) => (soltar = r))));
    render(<Tela />);
    digitar("01310100");
    digitar("01310");
    soltar({ json: () => Promise.resolve(PAULISTA) });
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByText("|||01310")).toBeInTheDocument();
  });
});
