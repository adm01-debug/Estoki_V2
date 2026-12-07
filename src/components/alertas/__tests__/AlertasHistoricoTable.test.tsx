import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import i18n from "@/i18n";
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

  it("alerta de pedido parado ganha o atalho para o pedido; os demais não", async () => {
    await i18n.changeLanguage("pt-BR");
    const parado: AlertaHistorico = {
      ...base,
      id: "a3",
      titulo: "Pedido parado: PED-1",
      dados_contexto: { fonte: "alert-pending-orders", pedido_id: "p-123" },
    };
    render(
      <MemoryRouter>
        <AlertasHistoricoTable historico={[parado, base]} {...props} />
      </MemoryRouter>
    );

    const links = screen.getAllByRole("link", { name: "Ver pedido" });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/pedidos/p-123");
  });
});
