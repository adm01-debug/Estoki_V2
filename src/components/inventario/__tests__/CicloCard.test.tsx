import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CicloCard } from "@/components/inventario/CicloCard";
import type { Ciclo } from "@/hooks/useInventarioCiclico";

const { meta } = vi.hoisted(() => ({ meta: { valor: 99 } }));

vi.mock("@/hooks/useInventarioConfig", () => ({
  useInventarioConfig: () => ({ config: { meta_acuracidade: meta.valor } }),
}));

const cicloBase: Ciclo = {
  id: "c1",
  nome: "Ciclo de teste",
  tipo: "completo",
  status: "concluido",
  data_agendada: new Date().toISOString(),
  total_posicoes: 10,
  posicoes_contadas: 10,
  divergencias_encontradas: 0,
  acuracidade: 99,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const corDoBadge = () => screen.getByText(/^\d+\.\d%$/).className;

describe("CicloCard", () => {
  beforeEach(() => {
    meta.valor = 99;
  });

  it("usa a meta configurada em vez do limite fixo de 98", () => {
    render(
      <CicloCard
        ciclo={cicloBase}
        onIniciar={vi.fn()}
        onContinuar={vi.fn()}
        onVerDetalhes={vi.fn()}
      />
    );
    expect(corDoBadge()).toContain("text-green-600");
  });

  it("fica ambar ate 3 pontos abaixo da meta e vermelho abaixo disso", () => {
    meta.valor = 99;
    const { rerender } = render(
      <CicloCard
        ciclo={{ ...cicloBase, acuracidade: 97 }}
        onIniciar={vi.fn()}
        onContinuar={vi.fn()}
        onVerDetalhes={vi.fn()}
      />
    );
    expect(corDoBadge()).toContain("text-amber-600");

    rerender(
      <CicloCard
        ciclo={{ ...cicloBase, acuracidade: 95 }}
        onIniciar={vi.fn()}
        onContinuar={vi.fn()}
        onVerDetalhes={vi.fn()}
      />
    );
    expect(corDoBadge()).toContain("text-red-600");
  });

  it("acompanha a meta quando ela muda", () => {
    meta.valor = 90;
    render(
      <CicloCard
        ciclo={{ ...cicloBase, acuracidade: 92 }}
        onIniciar={vi.fn()}
        onContinuar={vi.fn()}
        onVerDetalhes={vi.fn()}
      />
    );
    expect(corDoBadge()).toContain("text-green-600");
  });
});
