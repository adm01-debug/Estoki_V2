import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { FiltroRolavel } from "../FiltroRolavel";

// Os rotulos abaixo sao fixtures neutras de proposito: o que esta sob teste e a mecanica de
// rolagem, nao o texto, e assim o arquivo nao entra no baseline de `i18n:hardcoded`.
describe("FiltroRolavel (U-114)", () => {
  it("aplica scroll-snap na lista e mantem role/aria-label", () => {
    render(
      <FiltroRolavel role="group" aria-label="Segments" className="overflow-x-auto">
        <button type="button">Alpha</button>
      </FiltroRolavel>
    );

    const lista = screen.getByRole("group", { name: "Segments" });
    expect(lista.className).toContain("snap-x");
    expect(lista.className).toContain("snap-mandatory");
    expect(lista.className).toContain("overflow-x-auto");
  });

  it("traz a aba focada para a viewport", () => {
    const scrollIntoView = vi.fn();
    render(
      <FiltroRolavel aria-label="Segments">
        <button type="button">Beta</button>
      </FiltroRolavel>
    );

    const botao = screen.getByRole("button", { name: "Beta" });
    botao.scrollIntoView = scrollIntoView;
    botao.focus();

    expect(scrollIntoView).toHaveBeenCalledWith({ inline: "nearest", block: "nearest" });
  });

  it("nao mostra seta quando nada esta fora da viewport", () => {
    const { container } = render(
      <FiltroRolavel aria-label="Segments">
        <button type="button">Alpha</button>
      </FiltroRolavel>
    );

    // jsdom reporta scrollWidth === clientWidth (zero), logo nao ha transbordo e nem seta.
    expect(container.querySelectorAll("[aria-hidden='true']")).toHaveLength(0);
  });
});
