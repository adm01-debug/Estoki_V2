import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AlertasHistoricoTable,
  type AlertaHistorico,
} from "@/components/alertas/AlertasHistoricoTable";

const base: AlertaHistorico = {
  id: "a1",
  titulo: "Estoque abaixo do mínimo: Caneta",
  mensagem: "SKU-1: 2 un. (mínimo 10)",
  severidade: "critical",
  status: "ativo",
  created_at: new Date().toISOString(),
};

const props = {
  loading: false,
  filtroSeveridade: "todos",
  filtroStatus: "todos",
  onChangeSeveridade: vi.fn(),
  onChangeStatus: vi.fn(),
  onReconhecer: vi.fn(),
  onResolver: vi.fn(),
};

describe("AlertasHistoricoTable", () => {
  it("renderiza o status ignorado sem derrubar a aba", () => {
    const ignorado = { ...base, id: "a2", status: "ignorado" } as AlertaHistorico;
    render(<AlertasHistoricoTable historico={[ignorado]} {...props} />);

    expect(screen.getByText("Ignorado")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reconhecer" })).not.toBeInTheDocument();
  });

  it("não quebra com severidade fora da lista conhecida", () => {
    const desconhecida = { ...base, severidade: "critico" } as unknown as AlertaHistorico;
    render(<AlertasHistoricoTable historico={[desconhecida]} {...props} />);

    expect(screen.getByText(base.titulo)).toBeInTheDocument();
  });

  it("mantém os botões de tratamento do alerta ativo", () => {
    render(<AlertasHistoricoTable historico={[base]} {...props} />);

    expect(screen.getByRole("button", { name: "Reconhecer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Resolver" })).toBeInTheDocument();
  });
});
