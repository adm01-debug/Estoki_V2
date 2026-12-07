import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AceitarContagemDialog } from "../AceitarContagemDialog";
import type { Contagem } from "@/hooks/useInventarioCiclico/types";

const contagem: Contagem = {
  id: "c-1",
  ciclo_id: "ciclo-1",
  posicao_id: "pos-1",
  produto_id: "prod-1",
  produto_nome: "Alpha",
  quantidade_sistema: 10,
  quantidade_contada: 8,
  status: "divergencia",
  recontagem_necessaria: false,
};

// O botao de confirmacao e o unico que nao e Cancelar nem o "X" de fechar do Radix.
const ultimoBotao = () => {
  const botoes = screen
    .getAllByRole("button")
    .filter((b) => !b.querySelector("svg.lucide-x") && !b.textContent?.match(/cancel/i));
  return botoes[botoes.length - 1];
};

describe("AceitarContagemDialog", () => {
  it("so confirma com justificativa de ao menos 5 caracteres", async () => {
    const onConfirm = vi.fn().mockResolvedValue(true);
    const onClose = vi.fn();
    render(<AceitarContagemDialog contagem={contagem} onClose={onClose} onConfirm={onConfirm} />);

    expect(ultimoBotao()).toBeDisabled();
    const campo = screen.getByRole("textbox");
    fireEvent.change(campo, { target: { value: "abc" } });
    expect(ultimoBotao()).toBeDisabled();

    fireEvent.change(campo, { target: { value: "  conferido  " } });
    expect(ultimoBotao()).toBeEnabled();
    fireEvent.click(ultimoBotao());

    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(contagem, "conferido"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("mantem aberto quando a acao falha", async () => {
    const onConfirm = vi.fn().mockResolvedValue(false);
    const onClose = vi.fn();
    render(<AceitarContagemDialog contagem={contagem} onClose={onClose} onConfirm={onConfirm} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "conferido ok" } });
    fireEvent.click(ultimoBotao());
    await waitFor(() => expect(onConfirm).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
  });

  it("nao renderiza sem contagem", () => {
    render(<AceitarContagemDialog contagem={null} onClose={vi.fn()} onConfirm={vi.fn()} />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
