import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Package } from "lucide-react";
import { SidebarNavButton } from "../SidebarNavButton";
import type { NavItem } from "../sidebarNavData";
import { TooltipProvider } from "@/components/ui/tooltip";

// Mock de framer-motion e de useSound/useHaptics: ver o comentario em
// SidebarAccordionGroup.test.tsx — o mock global (src/test/setup.tsx) cobre
// motion.create(Link), que este componente usa quando expandido.

const item: NavItem = { path: "/estoque", icon: Package, label: "Estoque" };

function renderBotao(props: Partial<React.ComponentProps<typeof SidebarNavButton>> = {}) {
  render(
    <MemoryRouter>
      <TooltipProvider>
        <SidebarNavButton
          item={item}
          isActive={false}
          onClick={() => {}}
          collapsed={false}
          {...props}
        />
      </TooltipProvider>
    </MemoryRouter>
  );
  // Colapsado o rotulo so existe no Tooltip (nao no texto acessivel do link),
  // entao busca pelo unico link da arvore em vez de filtrar por nome.
  return screen.getByRole("link");
}

describe("SidebarNavButton", () => {
  // U-074: alvo de toque minimo (WCAG 2.5.5, 44px) no item expandido — antes
  // so o colapsado tinha h-11 fixo; o expandido dependia so do padding e podia
  // ficar abaixo de 44px com rotulo de uma linha.
  it("tem min-h-11 (44px) no item expandido", () => {
    const link = renderBotao({ collapsed: false });
    expect(link.className).toContain("min-h-11");
  });

  it("mantem min-h-11 tambem no item colapsado (alem do h-11 fixo)", () => {
    const link = renderBotao({ collapsed: true });
    expect(link.className).toContain("min-h-11");
  });

  // U-073: estado ativo nao e so cor — o icone ganha traco mais grosso.
  it("ativo: icone recebe stroke-width maior que o inativo", () => {
    renderBotao({ isActive: false });
    const inativo = document.querySelector("svg");
    expect(inativo).toHaveAttribute("stroke-width", "2");

    document.body.innerHTML = "";
    renderBotao({ isActive: true });
    const ativo = document.querySelector("svg");
    expect(ativo).toHaveAttribute("stroke-width", "2.5");
  });

  it("ativo: indicador lateral solido (opaco) aparece no DOM", () => {
    renderBotao({ isActive: true });
    // bg-primary sem sufixo de opacidade (ver classe no componente) — o teste
    // garante so que o indicador existe quando ativo; a cor opaca e por classe.
    const indicador = document.querySelector(".bg-primary");
    expect(indicador).not.toBeNull();
  });
});
