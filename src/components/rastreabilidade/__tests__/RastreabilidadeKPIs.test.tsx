import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RastreabilidadeKPIs } from "../RastreabilidadeKPIs";

describe("RastreabilidadeKPIs", () => {
  it("mostra os quatro contadores recebidos da página", () => {
    render(
      <RastreabilidadeKPIs
        stats={{ total: 41, recebimentos: 12, expedicoes: 7, armazenamentos: 3 }}
      />
    );
    for (const valor of ["41", "12", "7", "3"]) expect(screen.getByText(valor)).toBeInTheDocument();
  });
});
