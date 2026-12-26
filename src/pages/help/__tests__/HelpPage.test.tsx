import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import HelpPage from "../HelpPage";
import "@testing-library/jest-dom";

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/templates/BasePageTemplate", () => ({
  BasePageTemplate: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe("HelpPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  // V19: o campo de busca nao tinha value/onChange e a lista nunca filtrava.
  it("filtra as perguntas frequentes pelo termo digitado", async () => {
    const user = userEvent.setup();
    render(<HelpPage />);

    expect(screen.getByText(/Como realizar um invent/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Buscar dúvida"), "inventário");

    expect(screen.getByText(/Como realizar um invent/i)).toBeInTheDocument();
    expect(screen.queryByText(/divergência no recebimento/i)).not.toBeInTheDocument();
  });

  it("mostra mensagem de vazio quando nada casa com a busca", async () => {
    const user = userEvent.setup();
    render(<HelpPage />);

    await user.type(screen.getByLabelText("Buscar dúvida"), "zzzz-nao-existe");

    expect(
      screen.getByText(/Nenhuma pergunta encontrada para "zzzz-nao-existe"/i)
    ).toBeInTheDocument();
  });

  // V19: "Falar com Consultor" nao tinha onClick nem destino.
  it("abre o e-mail de suporte ao clicar em Falar com Consultor", async () => {
    const user = userEvent.setup();
    const hrefSpy = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        ...window.location,
        set href(v: string) {
          hrefSpy(v);
        },
      },
    });

    render(<HelpPage />);
    await user.click(screen.getByRole("button", { name: /Falar com Consultor/i }));

    expect(hrefSpy).toHaveBeenCalledWith(
      expect.stringContaining("mailto:suporte@promobrindes.com.br")
    );
  });
});
