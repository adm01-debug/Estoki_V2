import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import type { ComponentProps, ReactNode } from "react";
import { Package } from "lucide-react";
import { SidebarAccordionGroup } from "../SidebarAccordionGroup";
import type { SidebarGroup } from "../sidebarNavData";

// O mock global de framer-motion (src/test/setup.tsx) so expoe `motion.div`, e o
// item da sidebar usa `motion.button`. Aqui o mock cobre os dois.
type MotionProps<T extends keyof JSX.IntrinsicElements> = ComponentProps<T> & {
  children?: ReactNode;
};
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: MotionProps<"div">) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: MotionProps<"button">) => (
      <button {...props}>{children}</button>
    ),
  },
  AnimatePresence: ({ children }: { children?: ReactNode }) => <>{children}</>,
}));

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
  render(
    <SidebarAccordionGroup
      group={grupo}
      collapsed={false}
      pathname={pathname}
      onNavigate={() => {}}
    />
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
    expect(screen.getByRole("button", { name: "Picking" })).toHaveAttribute("aria-current", "page");
  });
});
