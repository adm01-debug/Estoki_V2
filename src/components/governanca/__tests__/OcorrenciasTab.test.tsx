import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hook = vi.hoisted(() => ({
  ocorrencias: { data: [] as Record<string, unknown>[], isLoading: false },
  criarOcorrencia: { mutate: vi.fn(), isPending: false },
  atualizarOcorrencia: { mutate: vi.fn(), isPending: false },
  stats: { data: null },
}));
vi.mock("@/hooks/useGovernanca", () => ({ useOcorrenciasPerda: () => hook }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));
vi.mock("@/lib/supabasePaginacao", () => ({
  buscarPaginado: vi.fn().mockResolvedValue({ linhas: [] }),
}));

import { OcorrenciasTab } from "../OcorrenciasTab";
import { lerQuantidade } from "@/services/quantidadeDaOcorrencia";

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

const ocorrencia = (extra: Record<string, unknown> = {}) => ({
  id: "o1",
  codigo: "OC-1",
  tipo: "avaria",
  status: "aberto",
  quantidade: 12,
  quantidade_devolvida: null,
  quantidade_desconhecida_motivo: null,
  created_at: "2026-12-27T10:00:00Z",
  ...extra,
});
const abrir = (...lista: Record<string, unknown>[]) => {
  hook.ocorrencias.data = lista;
  render(<OcorrenciasTab />);
};
const botao = (name: string | RegExp) => screen.getByRole("button", { name });
const escrever = (rotulo: string, value: string) =>
  fireEvent.change(screen.getByLabelText(rotulo), { target: { value } });

describe("lerQuantidade", () => {
  it.each([
    [{ quantidade: "", desconhecida: false, motivo: "" }, null],
    [{ quantidade: "0", desconhecida: false, motivo: "" }, null],
    [{ quantidade: "2.5", desconhecida: false, motivo: "" }, null],
    [{ quantidade: "9", desconhecida: true, motivo: " a " }, null],
    [
      { quantidade: "9", desconhecida: false, motivo: "x" },
      { quantidade: 9, quantidade_desconhecida_motivo: null },
    ],
    [
      { quantidade: "9", desconhecida: true, motivo: " não contado " },
      { quantidade: null, quantidade_desconhecida_motivo: "não contado" },
    ],
  ])("%o vira %o", (valor, esperado) => {
    expect(lerQuantidade(valor)).toEqual(esperado);
  });
});

describe("OcorrenciasTab", () => {
  beforeEach(() => vi.clearAllMocks());

  it("sem quantidade não registra; quem não sabe diz o motivo e vai vazia", () => {
    abrir();
    fireEvent.click(botao(/registrar ocorrência/i));
    expect(botao(/registrar ocorrência/i)).toBeDisabled();
    fireEvent.click(screen.getByLabelText("ocorrencia.naoSei"));
    expect(botao(/registrar ocorrência/i)).toBeDisabled();
    escrever("ocorrencia.motivo", "caixa fechada");
    fireEvent.click(botao(/registrar ocorrência/i));
    expect(hook.criarOcorrencia.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        quantidade: null,
        quantidade_desconhecida_motivo: "caixa fechada",
      })
    );
  });

  it("quantidade desconhecida aparece com o motivo, e dá para informar", () => {
    abrir(
      ocorrencia({ tipo: "extravio", quantidade: null, quantidade_desconhecida_motivo: "volume" })
    );
    expect(screen.getByText(/ocorrencia.desconhecida/)).toBeInTheDocument();
    fireEvent.click(botao("ocorrencia.informar"));
    expect(screen.queryByLabelText("ocorrencia.devolvidas")).toBeNull();
    escrever("ocorrencia.quantidade", "30");
    fireEvent.click(botao("ocorrencia.salvar"));
    expect(hook.atualizarOcorrencia.mutate).toHaveBeenCalledWith(
      {
        id: "o1",
        quantidade: 30,
        quantidade_desconhecida_motivo: null,
        quantidade_devolvida: null,
      },
      expect.anything()
    );
  });

  it("devolvidas não passam da quantidade", () => {
    abrir(ocorrencia());
    fireEvent.click(botao("ocorrencia.corrigir"));
    escrever("ocorrencia.devolvidas", "13");
    expect(botao("ocorrencia.salvar")).toBeDisabled();
    escrever("ocorrencia.devolvidas", "5");
    fireEvent.click(botao("ocorrencia.salvar"));
    expect(hook.atualizarOcorrencia.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ quantidade: 12, quantidade_devolvida: 5 }),
      expect.anything()
    );
  });

  it("reabrir leva a quantidade e volta para aberto", () => {
    abrir(ocorrencia({ status: "encerrado" }));
    fireEvent.click(botao("ocorrencia.reabrir"));
    escrever("ocorrencia.quantidade", "8");
    fireEvent.click(botao("ocorrencia.reabrir"));
    expect(hook.atualizarOcorrencia.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "o1", status: "aberto", quantidade: 8 }),
      expect.anything()
    );
  });

  it("encerrar sem dizer de onde o material sai não envia nada", () => {
    abrir(ocorrencia({ status: "investigacao" }));
    fireEvent.click(botao("Parecer"));
    expect(screen.getByRole("button", { name: "Encerrar com Parecer" })).toBeDisabled();
    expect(hook.atualizarOcorrencia.mutate).not.toHaveBeenCalled();
  });
});
