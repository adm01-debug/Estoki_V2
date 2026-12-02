import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter, Link, RouterProvider, createBrowserRouter } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { LeaveGuard } from "../LeaveGuard";

// O defeito que estes testes travam: `useUnsavedChanges` chamava `useBlocker`, que no
// react-router v7 EXIGE data router, enquanto o app usa <BrowserRouter> (src/App.tsx:22,24).
// Medido contra o codigo antigo, este mesmo render lancava
//   "useBlocker must be used within a data router."
// e como o LeaveGuard e montado sem condicao em FormularioTriagem.tsx:292,
// ConferenciaRecebimento.tsx:288 e Configuracoes.tsx:114, as tres telas nao abriam.

describe("LeaveGuard sem data router (<BrowserRouter>, que e o que o app usa)", () => {
  let aviso: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    aviso.mockRestore();
  });

  it("renderiza sem lancar, com e sem alteracao pendente", () => {
    expect(() =>
      render(
        <BrowserRouter>
          <LeaveGuard hasChanges={true} />
        </BrowserRouter>
      )
    ).not.toThrow();

    expect(() =>
      render(
        <BrowserRouter>
          <LeaveGuard hasChanges={false} />
        </BrowserRouter>
      )
    ).not.toThrow();
  });

  it("nao derruba a tela que o monta", () => {
    render(
      <BrowserRouter>
        <div>
          <LeaveGuard hasChanges={true} />
          <h1>Formulário de Triagem</h1>
        </div>
      </BrowserRouter>
    );
    // Antes do conserto a excecao do LeaveGuard impedia a arvore inteira de montar.
    expect(screen.getByRole("heading", { name: "Formulário de Triagem" })).toBeInTheDocument();
  });

  it("protege F5 e fechar a aba: beforeunload registrado e pedindo confirmacao", () => {
    const add = vi.spyOn(window, "addEventListener");
    render(
      <BrowserRouter>
        <LeaveGuard hasChanges={true} />
      </BrowserRouter>
    );
    const registro = add.mock.calls.find(([evento]) => evento === "beforeunload");
    expect(registro, "beforeunload tem de ser registrado").toBeDefined();

    const handler = registro![1] as (e: Partial<BeforeUnloadEvent>) => unknown;
    const evento = { preventDefault: vi.fn(), returnValue: "" } as unknown as BeforeUnloadEvent;
    handler(evento);
    expect(evento.preventDefault).toHaveBeenCalled();
    expect(String(evento.returnValue)).toContain("alterações não salvas");
    add.mockRestore();
  });

  it("sem alteracao pendente, beforeunload nao atrapalha a saida", () => {
    const add = vi.spyOn(window, "addEventListener");
    render(
      <BrowserRouter>
        <LeaveGuard hasChanges={false} />
      </BrowserRouter>
    );
    const registro = add.mock.calls.find(([evento]) => evento === "beforeunload");
    const handler = registro![1] as (e: Partial<BeforeUnloadEvent>) => unknown;
    const evento = { preventDefault: vi.fn(), returnValue: "" } as unknown as BeforeUnloadEvent;
    handler(evento);
    expect(evento.preventDefault).not.toHaveBeenCalled();
    add.mockRestore();
  });

  it("avisa no console que a navegacao interna nao e barrada, para a limitacao nao ser silenciosa", () => {
    render(
      <BrowserRouter>
        <LeaveGuard hasChanges={true} />
      </BrowserRouter>
    );
    const textos = aviso.mock.calls.flat().join(" ");
    expect(textos).toContain("LeaveGuard");
    expect(textos).toContain("U-122");
  });
});

describe("LeaveGuard COM data router (o caminho completo, quando a U-122 entrar)", () => {
  it("bloqueia a navegacao interna e mostra o dialogo", async () => {
    const usuario = userEvent.setup();
    const router = createBrowserRouter([
      {
        path: "/",
        element: (
          <div>
            <LeaveGuard hasChanges={true} />
            <Link to="/outra">Ir para outra</Link>
          </div>
        ),
      },
      { path: "/outra", element: <h1>Outra tela</h1> },
    ]);

    render(<RouterProvider router={router} />);
    await usuario.click(screen.getByRole("link", { name: "Ir para outra" }));

    expect(await screen.findByText("Sair sem salvar?")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Outra tela" })).not.toBeInTheDocument();
  });

  it("sem alteracao pendente, a navegacao passa direto", async () => {
    const usuario = userEvent.setup();
    const router = createBrowserRouter([
      {
        path: "/",
        element: (
          <div>
            <LeaveGuard hasChanges={false} />
            <Link to="/outra">Ir para outra</Link>
          </div>
        ),
      },
      { path: "/outra", element: <h1>Outra tela</h1> },
    ]);

    render(<RouterProvider router={router} />);
    await usuario.click(screen.getByRole("link", { name: "Ir para outra" }));

    expect(await screen.findByRole("heading", { name: "Outra tela" })).toBeInTheDocument();
    expect(screen.queryByText("Sair sem salvar?")).not.toBeInTheDocument();
  });
});
