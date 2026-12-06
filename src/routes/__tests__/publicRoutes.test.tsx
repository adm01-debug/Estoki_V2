import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";

const EXPLODE = "explode no render";

vi.mock("@/pages/auth/Login", () => ({
  default: () => {
    throw new Error(EXPLODE);
  },
}));
vi.mock("@/pages/auth/ForgotPassword", () => ({ default: () => <div>forgot-ok</div> }));
vi.mock("@/pages/auth/ResetPassword", () => ({ default: () => <div>reset-ok</div> }));
vi.mock("@/pages/auth/VerifyEmail", () => ({ default: () => <div>verify-ok</div> }));
vi.mock("@/pages/TwoFactorAuth", () => ({ default: () => <div>2fa-ok</div> }));
vi.mock("@/pages/Unauthorized", () => ({ default: () => <div>unauthorized-ok</div> }));
vi.mock("@/pages/Auth", () => ({ default: () => <div>auth-ok</div> }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

const { publicRoutes } = await import("../publicRoutes");

function renderizar(rota: string) {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>{publicRoutes}</Routes>
    </MemoryRouter>
  );
}

describe("rotas publicas — F429", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("erro dentro de uma rota publica cai no boundary, sem tela branca", async () => {
    renderizar("/auth/login");
    expect(await screen.findByText(/Ops! Algo deu errado/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Recarregar/ })).toBeInTheDocument();
  });

  it("rota publica saudavel continua renderizando normalmente", async () => {
    renderizar("/auth/forgot-password");
    expect(await screen.findByText("forgot-ok")).toBeInTheDocument();
    expect(screen.queryByText(/Ops! Algo deu errado/)).not.toBeInTheDocument();
  });

  it("as outras rotas publicas tambem estao montadas", async () => {
    for (const [rota, texto] of [
      ["/2fa", "2fa-ok"],
      ["/unauthorized", "unauthorized-ok"],
    ] as const) {
      const { unmount } = renderizar(rota);
      expect(await screen.findByText(texto)).toBeInTheDocument();
      unmount();
    }
  });
});
