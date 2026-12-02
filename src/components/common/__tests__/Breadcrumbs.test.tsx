import { describe, it, expect, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import i18n from "@/i18n";

// O mock local de framer-motion (motion.nav/div/span) saiu: o mock global
// (src/test/setup.tsx) passou a cobrir qualquer tag e a descartar as props de
// animacao, que aqui vazavam para o DOM como aviso do React.
import { TooltipProvider } from "@/components/ui/tooltip";
import { Breadcrumbs } from "../Breadcrumbs";

// O `BackButton` dentro do Breadcrumbs usa `Tooltip`, que exige `TooltipProvider` na arvore
// (no app quem fornece e o AppProviders).
function renderizarEm(rota: string) {
  return render(
    <TooltipProvider>
      <MemoryRouter initialEntries={[rota]}>
        <Breadcrumbs />
      </MemoryRouter>
    </TooltipProvider>
  );
}

describe("Breadcrumbs (U-152)", () => {
  // O lote B passou os rotulos da trilha para o i18n; sem instancia inicializada
  // `t()` devolve a propria chave e nenhum nome acessivel casa.
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  it("monta a trilha de uma rota de detalhe de recebimento", () => {
    renderizarEm("/recebimento/abc-123");

    // Nome da trilha vem de `navegacao.trilha` desde o lote B (antes era o
    // literal "Breadcrumb").
    const trilha = screen.getByRole("navigation", { name: "Trilha de navegação" });
    expect(trilha).toBeInTheDocument();
    // O primeiro nivel e o icone de casa; o nome acessivel vem do `title`.
    expect(screen.getByRole("link", { name: "Página inicial" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Recebimento" })).toHaveAttribute(
      "href",
      "/recebimento"
    );
    // O ultimo nivel nao e link. O rotulo ainda e o segmento cru: dar titulo ao registro
    // depende da etapa U-022, fora deste lote.
    expect(screen.getByText("abc-123")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "abc-123" })).not.toBeInTheDocument();
  });

  it("mascara id longo como Detalhes", () => {
    renderizarEm("/recebimento/00000000-0000-0000-0000-000000000000");
    expect(screen.getByText("Detalhes")).toBeInTheDocument();
  });

  it("nao renderiza na home nem no dashboard", () => {
    const { container: naHome } = renderizarEm("/");
    expect(naHome).toBeEmptyDOMElement();

    const { container: noDashboard } = renderizarEm("/dashboard");
    expect(noDashboard).toBeEmptyDOMElement();
  });
});
