import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NovoOndaDialog } from "@/components/ondas/NovoOndaDialog";

const insertados: string[] = [];
const toastSuccess = vi.fn();
const toastError = vi.fn();
const toastWarning = vi.fn();
const onSuccess = vi.fn();

/** Codigos devolvidos pelo gerador, em sequencia. */
let seq = 0;
/** Erro do proximo INSERT; `null` = sucesso. */
let proximoErro: { code: string; message: string } | null = null;

vi.mock("sonner", () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    error: (...a: unknown[]) => toastError(...a),
    warning: (...a: unknown[]) => toastWarning(...a),
  },
}));

vi.mock("@/lib/codigoOnda", () => ({
  gerarCodigoOnda: () => `ON-COD-${++seq}`,
}));

vi.mock("@/integrations/supabase/client", () => {
  const vazio = () => {
    const chain: Record<string, unknown> = {};
    chain.select = () => chain;
    chain.eq = () => chain;
    chain.is = () => chain;
    chain.limit = () => Promise.resolve({ data: [], error: null });
    chain.then = (resolve: (v: unknown) => unknown) => resolve({ data: [], error: null });
    return chain;
  };

  return {
    supabase: {
      from: (tabela: string) => {
        if (tabela === "tarefas") return { update: () => vazio() };

        return {
          select: () => vazio(),
          update: () => vazio(),
          insert: (linhas: { codigo: string }[]) => {
            insertados.push(linhas[0].codigo);
            const erro = proximoErro;
            proximoErro = null;
            return {
              select: () => ({
                single: () =>
                  Promise.resolve(
                    erro ? { data: null, error: erro } : { data: { id: "onda-nova" }, error: null }
                  ),
              }),
            };
          },
        };
      },
    },
  };
});

const abrirEDisparar = async () => {
  render(<NovoOndaDialog onSuccess={onSuccess} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /nova onda/i }));
  await user.click(screen.getByRole("button", { name: /criar/i }));
};

describe("NovoOndaDialog — codigo unico por tenant (E-162)", () => {
  beforeEach(() => {
    insertados.length = 0;
    seq = 0;
    proximoErro = null;
    vi.clearAllMocks();
  });

  it("regera o codigo e repete o INSERT quando o banco recusa com 23505", async () => {
    proximoErro = { code: "23505", message: "duplicate key value" };

    await abrirEDisparar();

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(insertados).toHaveLength(2);
    expect(new Set(insertados).size).toBe(2);
    expect(toastError).not.toHaveBeenCalled();
    expect(toastSuccess).toHaveBeenCalled();
  });

  it("nao repete o INSERT quando o erro nao e de codigo duplicado", async () => {
    proximoErro = { code: "42501", message: "permission denied" };

    await abrirEDisparar();

    await vi.waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(insertados).toHaveLength(1);
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("sem codigo, avisa e nao grava a onda", async () => {
    render(<NovoOndaDialog onSuccess={onSuccess} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /nova onda/i }));
    await user.clear(screen.getByDisplayValue(/^ON-COD-/));
    await user.click(screen.getByRole("button", { name: /criar/i }));
    expect(toastError).toHaveBeenCalledTimes(1);
    expect(insertados).toHaveLength(0);
  });
});
