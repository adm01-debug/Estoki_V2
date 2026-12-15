import { describe, expect, it } from "vitest";
import { comprimirImagem, LIMITE_IMAGEM_BYTES } from "../comprimirImagem";

// jsdom nao tem canvas nem createImageBitmap, entao aqui so se prova o contrato de saida segura:
// qualquer entrada que o navegador nao decodifica volta intacta (nunca lanca, nunca troca o tipo).
describe("comprimirImagem", () => {
  it("devolve o mesmo arquivo para formato que nao deve ser reencodado", async () => {
    const gif = new File([new Uint8Array([71, 73, 70])], "anim.gif", { type: "image/gif" });
    const saida = await comprimirImagem(gif);
    expect(saida).toBe(gif);
  });

  it("devolve o mesmo arquivo quando nao ha canvas disponivel", async () => {
    const jpeg = new File([new Uint8Array([255, 216, 255])], "nota.jpg", { type: "image/jpeg" });
    const saida = await comprimirImagem(jpeg);
    expect(saida).toBe(jpeg);
    expect(saida.type).toBe("image/jpeg");
  });

  it("mantem o teto da edge em 4 MB", () => {
    expect(LIMITE_IMAGEM_BYTES).toBe(4 * 1024 * 1024);
  });
});
