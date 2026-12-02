import { describe, it, expect, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { PendenciasEtapa } from "../PendenciasEtapa";

describe("PendenciasEtapa (U-133)", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  it("nao renderiza nada sem pendencia", () => {
    const { container } = render(<PendenciasEtapa pendencias={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("lista cada pendencia e pluraliza o titulo", () => {
    render(
      <PendenciasEtapa
        pendencias={[
          { id: "a", rotulo: "Conferir o volume 01" },
          { id: "b", rotulo: "Adicionar foto da etiqueta" },
        ]}
      />
    );

    expect(screen.getByText("Faltam 2 itens para avançar")).toBeInTheDocument();
    expect(screen.getByText("Conferir o volume 01")).toBeInTheDocument();
    expect(screen.getByText("Adicionar foto da etiqueta")).toBeInTheDocument();
  });

  it("usa o singular com uma pendencia", () => {
    render(<PendenciasEtapa pendencias={[{ id: "a", rotulo: "Confirmar a amostragem" }]} />);
    expect(screen.getByText("Falta 1 item para avançar")).toBeInTheDocument();
  });

  it("clicar na pendencia com seletor foca o campo correspondente", async () => {
    document.body.insertAdjacentHTML(
      "afterbegin",
      '<div id="etapa-alvo"><input id="campo-alvo" /></div>'
    );
    const alvo = document.getElementById("etapa-alvo") as HTMLElement;
    alvo.scrollIntoView = () => undefined;

    render(<PendenciasEtapa pendencias={[{ id: "a", rotulo: "Ir", seletor: "#etapa-alvo" }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Ir" }));

    expect(document.activeElement).toBe(document.getElementById("campo-alvo"));
  });

  it("pendencia sem seletor nao vira botao", () => {
    render(<PendenciasEtapa pendencias={[{ id: "a", rotulo: "Sem link" }]} />);
    expect(screen.queryByRole("button", { name: "Sem link" })).not.toBeInTheDocument();
  });
});
