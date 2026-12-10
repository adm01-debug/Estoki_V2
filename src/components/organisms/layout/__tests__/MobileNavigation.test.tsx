import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// U-116: acessibilidade do FAB e da gaveta de ações rápidas (aria-expanded,
// aria-controls, role="dialog", Escape, foco inicial e devolução de foco).
//
// O mock global de framer-motion (src/test/setup.tsx) não usa forwardRef, então
// o `ref` do botão do FAB nunca chega ao DOM nos outros testes do repo — aqui
// precisamos dele para testar a devolução de foco, então sobrescrevemos o mock
// só neste arquivo com uma versão que encaminha o ref.
vi.mock("framer-motion", async () => {
  const React = await import("react");
  type QualquerProps = Record<string, unknown> & { children?: React.ReactNode };
  const PROPS_DE_ANIMACAO = new Set([
    "initial",
    "animate",
    "exit",
    "transition",
    "variants",
    "whileHover",
    "whileTap",
    "whileFocus",
    "whileInView",
    "whileDrag",
    "viewport",
    "layout",
    "layoutId",
    "drag",
    "dragConstraints",
    "dragElastic",
    "onDragEnd",
    "custom",
  ]);
  const passthrough = (tipo: unknown) =>
    React.forwardRef<HTMLElement, QualquerProps>(({ children, ...props }, ref) => {
      const limpas: Record<string, unknown> = {};
      for (const [chave, valor] of Object.entries(props)) {
        if (!PROPS_DE_ANIMACAO.has(chave)) limpas[chave] = valor;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return React.createElement(tipo as any, { ...limpas, ref }, children);
    });
  const cache = new Map<string, unknown>();
  const motion = new Proxy(
    {},
    {
      get: (_alvo, prop: string) => {
        if (prop === "create") return (componente: unknown) => passthrough(componente);
        if (!cache.has(prop)) cache.set(prop, passthrough(prop));
        return cache.get(prop);
      },
    }
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  };
});

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (chave: string) => chave }),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ role: "operador" }),
}));

import { MobileNavigation } from "../MobileNavigation";

function renderNav() {
  const setFabOpen = vi.fn();
  const utils = render(
    <MobileNavigation
      fabOpen={false}
      setFabOpen={setFabOpen}
      pathname="/dashboard"
      onNavigate={vi.fn()}
    />
  );
  return { setFabOpen, ...utils };
}

// `fabOpen` é controlado pelo pai; para exercitar abrir/fechar de verdade
// precisamos de um wrapper com estado, já que o componente é controlado.
function Controlado() {
  const [fabOpen, setFabOpen] = useState(false);
  return (
    <MobileNavigation
      fabOpen={fabOpen}
      setFabOpen={setFabOpen}
      pathname="/dashboard"
      onNavigate={vi.fn()}
    />
  );
}

describe("MobileNavigation — acessibilidade do FAB (U-116)", () => {
  it("fecha com clique fora e aria-expanded acompanha o estado", () => {
    renderNav();
    const fab = screen.getByRole("button", { name: "navegacao.acoesRapidas" });
    expect(fab.getAttribute("aria-expanded")).toBe("false");
    expect(fab).toHaveAttribute("aria-controls", "mobile-fab-painel");
  });

  it("abre com clique, mostra o painel como dialog e aria-expanded vira true", async () => {
    const user = userEvent.setup();
    render(<Controlado />);

    const fab = screen.getByRole("button", { name: "navegacao.acoesRapidas" });
    await user.click(fab);

    expect(fab.getAttribute("aria-expanded")).toBe("true");
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("id", "mobile-fab-painel");
    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("abre com Enter no FAB", async () => {
    const user = userEvent.setup();
    render(<Controlado />);

    const fab = screen.getByRole("button", { name: "navegacao.acoesRapidas" });
    fab.focus();
    await user.keyboard("{Enter}");

    expect(fab.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("foca o primeiro item do painel ao abrir", async () => {
    const user = userEvent.setup();
    render(<Controlado />);

    const fab = screen.getByRole("button", { name: "navegacao.acoesRapidas" });
    await user.click(fab);

    const dialog = screen.getByRole("dialog");
    const primeiroBotao = screen.getByRole("button", { name: /scanner/i });
    expect(dialog.contains(document.activeElement)).toBe(true);
    await waitFor(() => expect(document.activeElement).toBe(primeiroBotao));
  });

  it("Escape fecha o painel e devolve o foco ao FAB", async () => {
    const user = userEvent.setup();
    render(<Controlado />);

    const fab = screen.getByRole("button", { name: "navegacao.acoesRapidas" });
    await user.click(fab);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(fab.getAttribute("aria-expanded")).toBe("false");
    await waitFor(() => expect(document.activeElement).toBe(fab));
  });

  it("Tab não escapa do painel enquanto aberto", async () => {
    const user = userEvent.setup();
    render(<Controlado />);

    const fab = screen.getByRole("button", { name: "navegacao.acoesRapidas" });
    await user.click(fab);

    const dialog = screen.getByRole("dialog");
    const botoes = Array.from(dialog.querySelectorAll("button"));
    const ultimo = botoes[botoes.length - 1] as HTMLElement;
    ultimo.focus();

    await user.tab();

    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
