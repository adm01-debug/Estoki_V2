import { describe, expect, it, vi } from "vitest";

const addImage = vi.fn();
const addPage = vi.fn();
const save = vi.fn();

vi.mock("jsbarcode", () => ({ default: vi.fn() }));

vi.mock("jspdf", () => {
  function FakePdf() {
    return {
      addImage,
      addPage,
      rect: vi.fn(),
      setFillColor: vi.fn(),
      setFont: vi.fn(),
      setFontSize: vi.fn(),
      setTextColor: vi.fn(),
      text: vi.fn(),
      save,
    };
  }
  return { jsPDF: FakePdf, default: { jsPDF: FakePdf } };
});

vi.mock("qrcode", () => ({
  default: { toDataURL: vi.fn(async () => "data:image/png;base64,QR") },
}));

import QRCode from "qrcode";
import { gerarEtiquetasPosicao, payloadQrPosicao } from "../etiquetasPosicao";

const posicao = { codigo: "A-01-02", tipo: "pallet" };

describe("etiqueta de posicao", () => {
  it("leva o QR que o Scanner reconhece como posicao", async () => {
    await gerarEtiquetasPosicao([posicao]);

    expect(JSON.parse(payloadQrPosicao("A-01-02"))).toEqual({ posicao: "A-01-02" });
    expect(QRCode.toDataURL).toHaveBeenCalledWith(payloadQrPosicao("A-01-02"), expect.any(Object));
    expect(addImage).toHaveBeenCalledWith("data:image/png;base64,QR", "PNG", 76, 11, 20, 20);
  });

  it("continua gerando uma pagina por posicao", async () => {
    addPage.mockClear();
    save.mockClear();

    const total = await gerarEtiquetasPosicao([posicao, { ...posicao, codigo: "A-01-03" }]);

    expect(total).toBe(2);
    expect(addPage).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledTimes(1);
  });
});
