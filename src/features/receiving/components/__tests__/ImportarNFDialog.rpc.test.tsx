import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import "@testing-library/jest-dom";
import { ImportarNFDialog } from "../ImportarNFDialog";

const mocks = vi.hoisted(() => {
  const rpc = vi.fn(async (_fn: string): Promise<{ data: unknown; error: null }> => ({
    data: "nfe-uuid",
    error: null,
  }));
  const limitFn = vi.fn(async () => ({ data: [{ sku: "SKU-A" }], error: null }));
  const inFn = vi.fn(() => ({ limit: limitFn }));
  const select = vi.fn(() => ({ in: inFn }));
  const from = vi.fn(() => ({ select }));
  const toastError = vi.fn();
  return { rpc, inFn, limitFn, select, from, toastError };
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (...args: unknown[]) => mocks.from(...args),
    rpc: (...args: unknown[]) => mocks.rpc(...args),
  },
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: (...a: unknown[]) => mocks.toastError(...a) },
}));

const parsed = {
  chaveAcesso: "35240112345678901234550010000000011000000010",
  numero: "1",
  serie: "1",
  dataEmissao: new Date("2026-12-12T10:00:00-03:00"),
  naturezaOperacao: "Venda",
  emitente: {
    cnpj: "12345678000190",
    razaoSocial: "Fornecedor 207",
    nomeFantasia: "Fornecedor",
    endereco: {
      logradouro: "",
      numero: "",
      bairro: "",
      cidade: "",
      uf: "",
      cep: "",
    },
  },
  destinatario: {
    cnpj: "",
    razaoSocial: "",
    endereco: {
      logradouro: "",
      numero: "",
      bairro: "",
      cidade: "",
      uf: "",
      cep: "",
    },
  },
  produtos: [
    {
      codigo: "SKU-A",
      ean: "7891234567890",
      descricao: "Produto A",
      ncm: "1",
      cfop: "1",
      unidade: "UN",
      quantidade: 10,
      valorUnitario: 10.05,
      valorTotal: 100.5,
    },
  ],
  transporte: { modalidade: "0" },
  totais: {
    valorProdutos: 100.5,
    valorFrete: 0,
    valorSeguro: 0,
    valorDesconto: 0,
    valorIPI: 0,
    valorICMS: 0,
    valorTotal: 100.5,
  },
  informacoesComplementares: "",
};

vi.mock("@/utils/parseNFXML", () => ({
  parseNFeXML: () => parsed,
  validateNFeXML: () => ({ valid: true, error: "" }),
}));

describe("ImportarNFDialog Ã¢â‚¬â€ etapa 207", () => {
  beforeEach(() => {
    mocks.rpc.mockClear();
    mocks.from.mockClear();
    mocks.select.mockClear();
    mocks.inFn.mockClear();
    mocks.toastError.mockClear();
  });

  afterEach(() => cleanup());

  /** A consulta de lotes da nota vem antes: aqui interessa a gravação. */
  const gravacoes = () =>
    (mocks.rpc.mock.calls as unknown as [string, { p_payload: Record<string, unknown> }][]).filter(
      ([fn]) => fn === "import_nfe"
    );

  const abrirComArquivo = async () => {
    fireEvent.click(screen.getByText("Importar NF"));
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const arquivo = { name: "nota.xml", text: async () => "<xml/>" };
    fireEvent.change(input, { target: { files: [arquivo] } });
    await waitFor(() => expect(screen.getByText(/Importar 1 itens/)).toBeInTheDocument());
  };

  it("grava documento, itens e lotes numa unica RPC transacional", async () => {
    render(<ImportarNFDialog trigger={<button>Importar NF</button>} />);
    await abrirComArquivo();

    fireEvent.click(screen.getByText(/Importar 1 itens/));

    await waitFor(() => expect(gravacoes()).toHaveLength(1));
    const [, args] = gravacoes()[0];
    expect(args.p_payload).not.toHaveProperty("mesma_nota");
    expect(args.p_payload).toMatchObject({
      chave_acesso: "35240112345678901234550010000000011000000010",
      numero: "1",
      serie: "1",
      valor_total: 100.5,
      emitente: { cnpj: "12345678000190", razao_social: "Fornecedor 207" },
      // E-130: o XML de origem acompanha o documento (sem ele a nota fica sem rastro fiscal).
      xml_content: "<xml/>",
    });
    expect(args.p_payload.itens).toEqual([
      {
        codigo: "SKU-A",
        ean: "7891234567890",
        descricao: "Produto A",
        quantidade: 10,
        valor_unitario: 10.05,
        valor_total: 100.5,
      },
    ]);
  });

  it("nao escreve em nfe_documents nem em lotes direto do cliente", async () => {
    render(<ImportarNFDialog trigger={<button>Importar NF</button>} />);
    await abrirComArquivo();

    fireEvent.click(screen.getByText(/Importar 1 itens/));
    await waitFor(() => expect(gravacoes()).toHaveLength(1));

    const tabelas = mocks.from.mock.calls.map((c) => (c as unknown as [string])[0]);
    expect(tabelas).toEqual(["produtos"]);
  });

  it("barra a importacao quando o XML traz SKU sem cadastro, sem chamar a RPC", async () => {
    mocks.limitFn.mockResolvedValueOnce({ data: [], error: null });
    render(<ImportarNFDialog trigger={<button>Importar NF</button>} />);
    await abrirComArquivo();

    fireEvent.click(screen.getByText(/Importar 1 itens/));

    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledTimes(1));
    expect(String(mocks.toastError.mock.calls[0][0])).toMatch(
      /Cadastre os produtos antes de importar/
    );
    expect(String(mocks.toastError.mock.calls[0][0])).toMatch(/SKU-A/);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  const GATILHO = "Importar NF";
  const comLote = (sku: string, sem_nota = false) =>
    mocks.rpc.mockResolvedValueOnce({
      data: [
        {
          numero_lote: "1-SKU-A",
          fornecedor: "Outro",
          produto: "Produto A",
          sku,
          quantidade: 4,
          sem_nota,
        },
      ],
      error: null,
    });

  it.each([
    ["chegada.mesmaNota", true],
    ["chegada.outraNota", false],
  ])("nota que ja tem lote: pergunta, e %s segue com a resposta", async (resposta, mesma) => {
    comLote("SKU-A");
    render(<ImportarNFDialog trigger={<button>{GATILHO}</button>} />);
    await abrirComArquivo();
    fireEvent.click(screen.getByText(/Importar 1 itens/));

    expect(await screen.findByRole("alert")).toHaveTextContent("1-SKU-A");
    expect(gravacoes()).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: resposta }));
    await waitFor(() => expect(gravacoes()).toHaveLength(1));
    expect(gravacoes()[0][1].p_payload).toMatchObject({ mesma_nota: mesma });
  });

  it("nota de mesmo numero so com outros produtos: nao pergunta", async () => {
    comLote("SKU-Z");
    render(<ImportarNFDialog trigger={<button>{GATILHO}</button>} />);
    await abrirComArquivo();
    fireEvent.click(screen.getByText(/Importar 1 itens/));
    await waitFor(() => expect(gravacoes()).toHaveLength(1));
  });

  it("material que chegou sem nota: avisa antes, e so importa se nao for o mesmo", async () => {
    comLote("SKU-A", true);
    render(<ImportarNFDialog trigger={<button>{GATILHO}</button>} />);
    await abrirComArquivo();
    fireEvent.click(screen.getByText(/Importar 1 itens/));

    expect(await screen.findByRole("alert")).toHaveTextContent("chegada.haMaterialSemNota");
    fireEvent.click(screen.getByRole("button", { name: "chegada.outroMaterial" }));
    await waitFor(() => expect(gravacoes()).toHaveLength(1));
    expect(gravacoes()[0][1].p_payload).not.toHaveProperty("mesma_nota");
  });

  it("material que chegou sem nota e e o desta nota: fecha sem importar", async () => {
    comLote("SKU-A", true);
    render(<ImportarNFDialog trigger={<button>{GATILHO}</button>} />);
    await abrirComArquivo();
    fireEvent.click(screen.getByText(/Importar 1 itens/));
    fireEvent.click(await screen.findByRole("button", { name: "chegada.informarAntes" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(gravacoes()).toHaveLength(0);
  });
});
