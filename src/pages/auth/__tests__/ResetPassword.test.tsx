import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const updateUser = vi.fn(async () => ({ error: null }));
const navigate = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { updateUser: (...args: unknown[]) => updateUser(...(args as [])) } },
}));
vi.mock("react-router-dom", () => ({ useNavigate: () => navigate }));
vi.mock("@/components/auth/BrandingContent", () => ({ BrandingContent: () => null }));

import ResetPasswordPage from "../ResetPassword";

const campo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`campo ausente: ${id}`);
  return el;
};

const digitar = (senha: string, confirmacao = senha) => {
  fireEvent.change(campo("password"), { target: { value: senha } });
  fireEvent.change(campo("confirm"), { target: { value: confirmacao } });
};

beforeEach(() => {
  updateUser.mockClear();
  navigate.mockClear();
});

describe("ResetPassword", () => {
  it("barra senha que nao cumpre as 5 regras", async () => {
    render(<ResetPasswordPage />);
    digitar("senha123");
    const botao = screen.getByRole("button", { name: /redefinir/i });
    expect(botao).toBeDisabled();
    fireEvent.submit(botao.closest("form") as HTMLFormElement);
    await waitFor(() => expect(updateUser).not.toHaveBeenCalled());
  });

  it("barra quando a confirmacao nao bate", () => {
    render(<ResetPasswordPage />);
    digitar("Senha#2026", "Senha#2027");
    expect(screen.getByRole("button", { name: /redefinir/i })).toBeDisabled();
  });

  it("aceita senha que cumpre as 5 regras e chama o Supabase", async () => {
    render(<ResetPasswordPage />);
    digitar("Senha#2026");
    const botao = screen.getByRole("button", { name: /redefinir/i });
    expect(botao).toBeEnabled();
    fireEvent.click(botao);
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ password: "Senha#2026" }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/auth/login"));
  });

  it("mostra o medidor com os 5 requisitos quando ha senha digitada", () => {
    render(<ResetPasswordPage />);
    fireEvent.change(campo("password"), { target: { value: "a" } });
    expect(screen.getByText(/Mínimo 8 caracteres/)).toBeInTheDocument();
    expect(screen.getByText(/Caractere especial/)).toBeInTheDocument();
  });

  it("mostra e volta a esconder a senha digitada", () => {
    render(<ResetPasswordPage />);
    const mostrar = screen.getAllByRole("button", { name: /senha.mostrar|Mostrar senha/ })[0];
    expect(campo("password")).toHaveAttribute("type", "password");
    fireEvent.click(mostrar);
    expect(campo("password")).toHaveAttribute("type", "text");
    expect(campo("confirm")).toHaveAttribute("type", "password");
    fireEvent.click(mostrar);
    expect(campo("password")).toHaveAttribute("type", "password");
  });
});
