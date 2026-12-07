import { describe, expect, it, vi, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { FilialSwitcher } from "../FilialSwitcher";

const estado = {
  filiais: [] as { id: string; codigo: string; nome: string; ativo: boolean }[],
  isLoading: false,
  filialAtual: null as string | null,
  setFilialAtual: vi.fn(),
};

vi.mock("@/contexts/TenantContext", () => ({
  useTenant: () => estado,
}));

describe("FilialSwitcher", () => {
  // O rotulo de acessibilidade passou a vir do i18n; sem a instancia inicializada
  // o componente renderiza a chave crua e a busca por nome falha.
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  it("nao aparece quando o usuario tem uma filial so", () => {
    estado.isLoading = false;
    estado.filiais = [{ id: "a", codigo: "01", nome: "Matriz", ativo: true }];
    const { container } = render(<FilialSwitcher />);
    expect(container).toBeEmptyDOMElement();
  });

  it("nao aparece enquanto a lista carrega", () => {
    estado.isLoading = true;
    estado.filiais = [
      { id: "a", codigo: "01", nome: "Matriz", ativo: true },
      { id: "b", codigo: "02", nome: "Filial SP", ativo: true },
    ];
    const { container } = render(<FilialSwitcher />);
    expect(container).toBeEmptyDOMElement();
  });

  it("aparece com o codigo e o nome da filial em uso", () => {
    estado.isLoading = false;
    estado.filiais = [
      { id: "a", codigo: "01", nome: "Matriz", ativo: true },
      { id: "b", codigo: "02", nome: "Filial SP", ativo: true },
    ];
    estado.filialAtual = "b";
    render(<FilialSwitcher />);
    expect(screen.getByRole("combobox", { name: "Filial em uso" })).toBeInTheDocument();
    expect(screen.getByText("02 — Filial SP")).toBeInTheDocument();
  });

  it("ignora filial inativa na contagem", () => {
    estado.isLoading = false;
    estado.filiais = [
      { id: "a", codigo: "01", nome: "Matriz", ativo: true },
      { id: "b", codigo: "02", nome: "Desativada", ativo: false },
    ];
    estado.filialAtual = "a";
    const { container } = render(<FilialSwitcher />);
    expect(container).toBeEmptyDOMElement();
  });
});
