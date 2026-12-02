import { describe, it, expect, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { ResumoRevisaoConferencia } from "../ResumoRevisaoConferencia";

describe("ResumoRevisaoConferencia (U-139)", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  function renderizar(
    sobrescritas: Partial<React.ComponentProps<typeof ResumoRevisaoConferencia>>
  ) {
    return render(
      <ResumoRevisaoConferencia
        quantidadeConferida={100}
        quantidadeEsperada={100}
        pesoConferido={12.5}
        pesoEsperado={null}
        tipoEmbalagem="original"
        volumesConferidos={2}
        volumesTotal={2}
        {...sobrescritas}
      />
    );
  }

  it("mostra zero de diferenca quando bate com o esperado", () => {
    renderizar({});
    const linhaQuantidade = screen.getByRole("rowheader", { name: "Quantidade" }).closest("tr");
    expect(linhaQuantidade).toHaveTextContent("100 / 100");
    expect(linhaQuantidade).toHaveTextContent("0");
  });

  it("mostra o delta negativo da quantidade quando falta item", () => {
    renderizar({ quantidadeConferida: 93 });
    const linhaQuantidade = screen.getByRole("rowheader", { name: "Quantidade" }).closest("tr");
    expect(linhaQuantidade).toHaveTextContent("93 / 100");
    expect(linhaQuantidade).toHaveTextContent("-7");
  });

  it("mostra o delta positivo com sinal explicito", () => {
    renderizar({ quantidadeConferida: 104 });
    expect(screen.getByRole("rowheader", { name: "Quantidade" }).closest("tr")).toHaveTextContent(
      "+4"
    );
  });

  it("deixa o delta de peso em branco quando nao ha peso esperado", () => {
    renderizar({});
    expect(screen.getByRole("rowheader", { name: "Peso" }).closest("tr")).toHaveTextContent("—");
  });

  it("conta volumes conferidos contra o total", () => {
    renderizar({ volumesConferidos: 1, volumesTotal: 3 });
    const linhaVolumes = screen
      .getByRole("rowheader", { name: "Volumes conferidos" })
      .closest("tr");
    expect(linhaVolumes).toHaveTextContent("1 / 3");
    expect(linhaVolumes).toHaveTextContent("-2");
  });
});
