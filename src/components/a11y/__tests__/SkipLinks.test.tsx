import { render, screen } from "@testing-library/react";
import { describe, it, expect, beforeAll } from "vitest";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import { SkipLinks } from "../SkipLinks";

describe("SkipLinks", () => {
  // Os rotulos padrao passaram a vir do i18n; sem a instancia inicializada o
  // componente renderiza a chave crua.
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  it("expõe os alvos existentes no AppLayout: #main-content e #main-nav", () => {
    render(<SkipLinks />);

    const main = screen.getByRole("link", { name: "Pular para conteúdo principal" });
    const nav = screen.getByRole("link", { name: "Pular para navegação" });

    expect(main).toHaveAttribute("href", "#main-content");
    expect(nav).toHaveAttribute("href", "#main-nav");
  });

  it("usa um landmark de navegação rotulado", () => {
    render(<SkipLinks />);

    expect(screen.getByRole("navigation", { name: "Links de atalho" })).toBeInTheDocument();
  });

  it("respeita alvos customizados", () => {
    render(<SkipLinks links={[{ id: "conteudo", label: "Ir ao conteúdo" }]} />);

    const custom = screen.getByRole("link", { name: "Ir ao conteúdo" });
    expect(custom).toHaveAttribute("href", "#conteudo");
    expect(screen.queryByRole("link", { name: "Pular para navegação" })).not.toBeInTheDocument();
  });
});
