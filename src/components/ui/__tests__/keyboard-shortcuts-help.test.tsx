import { render, screen, act } from "@testing-library/react";
import { useEffect, useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { KeyboardShortcutsHelp } from "../keyboard-shortcuts-help";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcuts";
import { ATALHOS_NAVEGACAO } from "@/hooks/useNavigationShortcuts";

/**
 * F355: o painel de ajuda nunca abria — o AppProviders importava um arquivo
 * apagado no U-041 — e mostrava uma lista fixa presa no Ctrl, com
 * Ctrl+Shift+X para /expedicao, rota que a F346 removeu.
 */
describe("KeyboardShortcutsHelp (F355)", () => {
  it("lista exatamente os atalhos registrados, com o Alt de verdade", () => {
    render(
      <MemoryRouter>
        <KeyboardShortcutsHelp open onOpenChange={() => {}} withTrigger={false} />
      </MemoryRouter>
    );

    for (const atalho of ATALHOS_NAVEGACAO) {
      expect(screen.getByText(atalho.descricaoKey)).toBeInTheDocument();
    }
    expect(screen.queryByText("Ctrl")).not.toBeInTheDocument();
    expect(screen.getAllByText("Alt").length).toBeGreaterThan(0);
    expect(screen.queryByText(/expedi/i)).not.toBeInTheDocument();
  });

  it("abre com ? (Shift+/) e fecha com Escape", async () => {
    function Probe() {
      const [open, setOpen] = useState(false);
      useKeyboardShortcut("?", () => setOpen(true), ["shift"]);
      useEffect(() => {
        const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onEsc);
        return () => window.removeEventListener("keydown", onEsc);
      }, []);
      return <KeyboardShortcutsHelp open={open} onOpenChange={setOpen} withTrigger={false} />;
    }

    render(
      <MemoryRouter>
        <Probe />
      </MemoryRouter>
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await act(async () => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", { key: "?", code: "Slash", shiftKey: true })
      );
    });
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    await act(async () => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
