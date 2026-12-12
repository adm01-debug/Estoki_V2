// F144: registro de troca/devolucao envelhecia indefinidamente sem nenhum sinal na tela.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SLA_DIAS_RESOLUCAO, slaDoRegistro } from "@/lib/slaTrocas";
import { RegistroCard } from "../RegistroCard";
import type { TrocaDevolucao } from "@/hooks/useTrocasDevolucoes";

const diasAtras = (dias: number) =>
  new Date(Date.now() - dias * 86_400_000).toISOString();

const registro = (over: Partial<TrocaDevolucao> = {}): TrocaDevolucao =>
  ({
    id: "td-1",
    tipo: "troca",
    pedido: "P-1",
    cliente: "Cliente",
    produto: "Caneca",
    quantidade: 2,
    motivo: "defeito",
    status: "aberto",
    data_abertura: diasAtras(1),
    created_at: diasAtras(1),
    updated_at: diasAtras(1),
    ...over,
  }) as TrocaDevolucao;

describe("SLA de trocas e devolucoes", () => {
  it("conta dias corridos desde a abertura", () => {
    expect(slaDoRegistro(registro({ data_abertura: diasAtras(3) })).dias).toBe(3);
  });

  it("vence so depois do prazo e enquanto nao estiver concluido", () => {
    const noPrazo = slaDoRegistro(registro({ data_abertura: diasAtras(SLA_DIAS_RESOLUCAO) }));
    const vencido = slaDoRegistro(registro({ data_abertura: diasAtras(SLA_DIAS_RESOLUCAO + 2) }));
    expect(noPrazo.vencido).toBe(false);
    expect(vencido).toMatchObject({ vencido: true, dias: SLA_DIAS_RESOLUCAO + 2 });

    for (const status of ["finalizado", "recusado"] as const) {
      expect(slaDoRegistro(registro({ status, data_abertura: diasAtras(30) })).vencido).toBe(false);
    }
  });

  it("mostra o aviso de SLA no card do registro vencido", () => {
    render(
      <RegistroCard
        registro={registro({ data_abertura: diasAtras(SLA_DIAS_RESOLUCAO + 1) })}
        onView={() => {}}
      />
    );
    expect(screen.getByText(/Fora do SLA há/i)).toBeInTheDocument();
  });

  it("nao avisa SLA no registro dentro do prazo", () => {
    render(<RegistroCard registro={registro({ data_abertura: diasAtras(1) })} onView={() => {}} />);
    expect(screen.queryByText(/Fora do SLA/i)).toBeNull();
    expect(screen.getByText(/1 dias em aberto/i)).toBeInTheDocument();
  });
});
