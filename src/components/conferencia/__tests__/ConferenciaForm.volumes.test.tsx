// E-128: o numero de volumes vinha de `Math.ceil(quantidade/100)` — um volume inventado a
// partir da quantidade pedida. Agora quem declara e o operador, e o esperado por volume so
// aparece quando a origem informou.
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { ConferenciaForm } from "../ConferenciaForm";
import { VolumeContagem } from "@/features/quality/components/VolumeContagem";
import type { VolumeData, TipoEmbalagem } from "../types";

const volume = (id: number, qtdEsperada: number | null): VolumeData => ({
  id,
  numero: String(id).padStart(2, "0"),
  qtdEsperada,
  qtdContada: null,
  conferido: false,
});

const propsDoForm = (volumes: VolumeData[], onNumeroVolumesChange = vi.fn()) => ({
  volumes,
  quantidadeConferida: 0,
  setQuantidadeConferida: vi.fn(),
  pesoConferido: 0,
  setPesoConferido: vi.fn(),
  tipoEmbalagem: "original" as TipoEmbalagem,
  setTipoEmbalagem: vi.fn(),
  observacoes: "",
  setObservacoes: vi.fn(),
  quantidadeEsperada: 250,
  onNumeroVolumesChange,
  handleVolumeChange: vi.fn(),
  handleVolumeConfirm: vi.fn(),
  balancaConectada: false,
  leituraBalanca: null,
});

describe("ConferenciaForm — volumes declarados (E-128)", () => {
  it("mostra o total de volumes atual e repassa o numero informado pelo operador", () => {
    const onNumeroVolumesChange = vi.fn();
    render(<ConferenciaForm {...propsDoForm([volume(1, null)], onNumeroVolumesChange)} />);

    const campo = screen.getByLabelText(/Volumes recebidos/i);
    expect(campo).toHaveValue(1);

    // O campo e controlado pelo total atual: trocar o valor exige um `change` unico.
    fireEvent.change(campo, { target: { value: "3" } });

    expect(onNumeroVolumesChange).toHaveBeenLastCalledWith(3);
  });

  it("nao estima esperado por volume quando a origem nao informou", () => {
    render(
      <VolumeContagem
        volumes={[volume(1, null)]}
        onVolumeChange={vi.fn()}
        onVolumeConfirm={vi.fn()}
        totalEsperado={250}
      />
    );

    expect(screen.getByText(/Esperado:\s*não informado/i)).toBeInTheDocument();
  });

  it("mostra o esperado por volume quando ele existe", () => {
    render(
      <VolumeContagem
        volumes={[volume(1, 50)]}
        onVolumeChange={vi.fn()}
        onVolumeConfirm={vi.fn()}
        totalEsperado={100}
      />
    );

    expect(screen.getByText(/Esperado:\s*50 un/i)).toBeInTheDocument();
  });

  // F135: recebimento de ate 100 un tem 1 volume; o cartao precisa nascer aberto para o operador
  // encontrar "Confirmar Volume" e o stepper sair do passo 2.
  it("abre o unico volume para confirmar, sem depender de clique no cartao", () => {
    render(
      <VolumeContagem
        volumes={[volume(1, 80)]}
        onVolumeChange={vi.fn()}
        onVolumeConfirm={vi.fn()}
        totalEsperado={80}
      />
    );

    expect(screen.getByLabelText(/Quantidade Contada/i)).toBeInTheDocument();
  });

  // F135: o total de volumes e declarado pelo operador e chega depois do primeiro render; o cartao
  // novo tem que abrir sozinho, senao ninguem confirma o volume e o stepper para.
  it("abre o volume novo quando o operador aumenta o total recebido", () => {
    const { rerender } = render(
      <VolumeContagem
        volumes={[volume(1, 80)]}
        onVolumeChange={vi.fn()}
        onVolumeConfirm={vi.fn()}
        totalEsperado={80}
      />
    );

    rerender(
      <VolumeContagem
        volumes={[volume(1, 80), { ...volume(2, null), numero: "02" }]}
        onVolumeChange={vi.fn()}
        onVolumeConfirm={vi.fn()}
        totalEsperado={80}
      />
    );

    expect(screen.getByLabelText(/Quantidade Contada/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /confirmar volume/i })).toBeInTheDocument();
  });
});
