import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PosicaoEtiquetaQr } from "../components/posicao-detalhes/PosicaoEtiquetaQr";

const { gerar } = vi.hoisted(() => ({ gerar: vi.fn(() => Promise.resolve(1)) }));

vi.mock("@/lib/etiquetasPosicao", () => ({ gerarEtiquetasPosicao: gerar }));
vi.mock("@/components/display/QRCode", () => ({
  QRCode: ({ value }: { value: string }) => <div data-testid="qr-posicao" data-value={value} />,
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (chave: string, vars?: Record<string, unknown>) => {
      if (vars && typeof vars.codigo === "string") return `${chave} ${vars.codigo}`;
      return chave;
    },
  }),
}));

const posicao = {
  id: "p1",
  codigo: "A-01-01",
  tipo: "box",
  status: "livre",
  zona: "A",
  secao: "01",
  nivel: "1",
  capacidade_kg: 500,
  saldos: [],
} as never;

describe("PosicaoEtiquetaQr", () => {
  beforeEach(() => gerar.mockClear());

  it("mostra o QR com o codigo da posicao", () => {
    render(<PosicaoEtiquetaQr position={posicao} />);
    expect(screen.getByTestId("qr-posicao")).toHaveAttribute("data-value", "A-01-01");
  });

  it("imprime a etiqueta da posicao com o QR", async () => {
    render(<PosicaoEtiquetaQr position={posicao} />);
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: /wms\.positionQr\.printAria A-01-01/ }));
    await waitFor(() => expect(gerar).toHaveBeenCalledTimes(1));
    expect(gerar.mock.calls[0][0]).toEqual([
      {
        codigo: "A-01-01",
        tipo: "box",
        zona: "A",
        secao: "01",
        nivel: "1",
        capacidade_kg: 500,
      },
    ]);
  });
});
