import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Package } from "lucide-react";
import { SidebarAccordionGroup } from "../SidebarAccordionGroup";
import type { SidebarGroup } from "../sidebarNavData";

// O mock local de framer-motion que vivia aqui (motion.div + motion.button) foi
// escrito porque o mock global so expunha `motion.div`. O global agora cobre
// qualquer tag e o `motion.create` (src/test/setup.tsx) — e precisava cobrir: o
// `SidebarNavButton` do lote B usa `motion.create(Link)`, que o mock local nao
// tinha, e a suite quebrava em "motion.create is not a function".

/**
 * U-093: o estado aberto/fechado do grupo da sidebar e exposto pelo Radix
 * (aria-expanded sempre; aria-controls quando aberto — o conteudo so existe no
 * DOM nesse estado, ver @radix-ui/react-collapsible dist/index.mjs:66-67).
 * Nada no repo garantia isso: trocar a biblioteca de collapsible derrubaria o
 * anuncio em silencio. Este teste e o guarda.
 */
const grupo: SidebarGroup = {
  label: "Operacao",
  icon: Package,
  items: [
    { path: "/estoque", icon: Package, label: "Estoque" },
    { path: "/picking", icon: Package, label: "Picking" },
  ],
};

function renderGrupo(pathname = "/outro") {
  // MemoryRouter: depois do lote B o item do menu e um `<Link>` (nova aba com
  // ctrl-clique), e Link sem contexto de rota estoura em `basename`.
  render(
    <MemoryRouter initialEntries={[pathname]}>
      <SidebarAccordionGroup
        group={grupo}
        collapsed={false}
        pathname={pathname}
        onNavigate={() => {}}
      />
    </MemoryRouter>
  );
  return screen.getByRole("button", { name: /Operacao/i });
}

describe("SidebarAccordionGroup", () => {
  it("anuncia o grupo fechado com aria-expanded=false", () => {
    const gatilho = renderGrupo();

    expect(gatilho).toHaveAttribute("aria-expanded", "false");
    // Fechado o Radix nao renderiza o conteudo, logo nao aponta aria-controls.
    expect(gatilho).not.toHaveAttribute("aria-controls");
  });

  it("ao abrir, liga aria-expanded=true e aria-controls ao conteudo no DOM", () => {
    const gatilho = renderGrupo();

    fireEvent.click(gatilho);

    expect(gatilho).toHaveAttribute("aria-expanded", "true");
    const controlado = gatilho.getAttribute("aria-controls");
    expect(controlado).toBeTruthy();
    expect(document.getElementById(controlado as string)).not.toBeNull();
  });

  it("abre ja expandido quando a rota atual esta no grupo", () => {
    const gatilho = renderGrupo("/picking");
    expect(gatilho).toHaveAttribute("aria-expanded", "true");
    // Papel `link`, nao `button`: o item do menu virou `<Link>` no lote B.
    expect(screen.getByRole("link", { name: "Picking" })).toHaveAttribute("aria-current", "page");
  });
});
