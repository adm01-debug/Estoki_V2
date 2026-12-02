import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ComponentProps, ReactNode } from "react";

// O mock global de framer-motion (src/test/setup.tsx) cobre so `motion.div`; o Breadcrumbs usa
// `motion.nav` e `motion.span`, por isso o mock mais completo fica aqui.
vi.mock("framer-motion", () => {
  const criar = (tag: "nav" | "div" | "span") =>
    function MotionTag({
      children,
      variants: _variants,
      initial: _initial,
      animate: _animate,
      ...resto
    }: ComponentProps<"div"> & {
      children?: ReactNode;
      variants?: unknown;
      initial?: unknown;
      animate?: unknown;
    }) {
      const Tag = tag;
      return <Tag {...resto}>{children}</Tag>;
    };
  return {
    motion: { nav: criar("nav"), div: criar("div"), span: criar("span") },
    AnimatePresence: ({ children }: { children?: ReactNode }) => <>{children}</>,
  };
});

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
  it("monta a trilha de uma rota de detalhe de recebimento", () => {
    renderizarEm("/recebimento/abc-123");

    const trilha = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(trilha).toBeInTheDocument();
    // O primeiro nivel e o icone de casa; o nome acessivel vem do `title` (Breadcrumbs.tsx:165).
    expect(screen.getByRole("link", { name: "Página Inicial" })).toHaveAttribute("href", "/");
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
