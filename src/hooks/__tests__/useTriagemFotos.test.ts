import { describe, it, expect } from "vitest";
import {
  TIPOS_IMAGEM_TRIAGEM,
  TAMANHO_MAX_FOTO_TRIAGEM_BYTES,
  arquivoTriagemAceito,
} from "../useTriagemFotos";

function arquivo(nome: string, tipo: string, tamanho: number) {
  const file = new File([new Uint8Array(1)], nome, { type: tipo });
  Object.defineProperty(file, "size", { value: tamanho });
  return file;
}

describe("F691 — validacao de foto de triagem", () => {
  it("aceita imagem dentro do limite", () => {
    expect(TIPOS_IMAGEM_TRIAGEM).toContain("image/jpeg");
    expect(arquivoTriagemAceito(arquivo("a.jpg", "image/jpeg", 1024))).toBeNull();
  });

  it("recusa arquivo que nao e imagem", () => {
    expect(arquivoTriagemAceito(arquivo("nota.pdf", "application/pdf", 1024))).toContain("imagem");
    expect(arquivoTriagemAceito(arquivo("a.exe", "application/octet-stream", 10))).toContain(
      "imagem"
    );
  });

  it("recusa imagem acima do limite de tamanho", () => {
    const grande = arquivo("a.png", "image/png", TAMANHO_MAX_FOTO_TRIAGEM_BYTES + 1);
    expect(arquivoTriagemAceito(grande)).toContain("MB");
  });
});
