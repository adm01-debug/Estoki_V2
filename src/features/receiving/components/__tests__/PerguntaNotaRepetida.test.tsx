import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const criar = vi.fn();
const rpc = vi.fn();
const PRODUTO = "550e8400-e29b-41d4-a716-446655440000";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    from: () => ({
      select: () => ({
        order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }),
      }),
    }),
  },
}));
vi.mock("../../hooks/useRecebimentos", () => ({
  useRecebimentos: () => ({ createRecebimento: { mutateAsync: criar } }),
}));
// Os campos tem teste proprio: aqui so interessa o que acontece ao criar.
vi.mock("../novo-recebimento/FormFields", () => ({
  FormFields: ({ setFormData }: { setFormData: (f: (d: object) => object) => void }) => (
    <button
      type="button"
      onClick={() =>
        setFormData((d) => ({
          ...d,
          produto_id: PRODUTO,
          numero_lote: "L-2",
          nf_entrada: "970",
          quantidade: 10,
          quantidade_pedida: 10,
        }))
      }
    >
      preencher
    </button>
  ),
}));

import { NovoRecebimentoDialog } from "../NovoRecebimentoDialog";

const LOTE = {
  numero_lote: "970-CAN",
  fornecedor: "Canecas Sul",
  produto: "Caneca",
  sku: "CAN",
  quantidade: 100,
  situacao: "recebido",
};

async function criarComNota() {
  render(<NovoRecebimentoDialog />);
  fireEvent.click(screen.getByRole("button", { name: /Novo/ }));
  fireEvent.click(await screen.findByRole("button", { name: "preencher" }));
  fireEvent.click(screen.getByRole("button", { name: /Criar Recebimento/ }));
}

describe("Novo Recebimento com nota que já tem lote", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    criar.mockResolvedValue({ id: "novo" });
  });

  it("pergunta antes de criar, mostrando o lote que existe", async () => {
    rpc.mockResolvedValue({ data: [LOTE], error: null });
    await criarComNota();
    const quadro = await screen.findByRole("alert");
    expect(quadro).toHaveTextContent("970-CAN");
    expect(quadro).toHaveTextContent("Canecas Sul");
    expect(rpc).toHaveBeenCalledWith("lotes_da_nota", { p_nota: "970", p_produto_id: PRODUTO });
    expect(criar).not.toHaveBeenCalled();
  });

  it("outra parte: cria", async () => {
    rpc.mockResolvedValue({ data: [LOTE], error: null });
    await criarComNota();
    fireEvent.click(await screen.findByRole("button", { name: "chegada.outraParte" }));
    await waitFor(() => expect(criar).toHaveBeenCalledTimes(1));
  });

  it("mesma mercadoria: fecha sem criar", async () => {
    rpc.mockResolvedValue({ data: [LOTE], error: null });
    await criarComNota();
    fireEvent.click(await screen.findByRole("button", { name: "chegada.mesmaNaoCriar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(criar).not.toHaveBeenCalled();
  });

  it("nota nova, ou banco sem a função: cria direto, como hoje", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "PGRST202", message: "não existe" } });
    await criarComNota();
    await waitFor(() => expect(criar).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
