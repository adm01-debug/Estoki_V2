import { describe, it, expect, vi } from "vitest";
import {
  TOTAL_CODIGOS_BACKUP,
  codigoBackupValido,
  gerarCodigoBackup,
  normalizarCodigoBackup,
} from "@/lib/mfaCodigosBackup";

/** Sequencia deterministica so para o teste nao depender do Math.random. */
function aleatorioFixo(): () => number {
  let i = 0;
  const valores = [0.01, 0.13, 0.29, 0.37, 0.45, 0.53, 0.61, 0.7, 0.82, 0.95];
  return () => valores[i++ % valores.length];
}

describe("codigos de recuperacao do MFA", () => {
  it("gera 10 caracteres agrupados e fora do alfabeto ambiguo", () => {
    const codigo = gerarCodigoBackup(aleatorioFixo());
    expect(codigo).toMatch(/^[A-Z2-9]{5}-[A-Z2-9]{5}$/);
    expect(codigo).not.toMatch(/[01OIL]/);
    expect(codigoBackupValido(codigo)).toBe(true);
  });

  it("aceita o mesmo codigo com hifen, espaco ou minuscula", () => {
    expect(normalizarCodigoBackup("abcde-fghij")).toBe("ABCDEFGHIJ");
    expect(normalizarCodigoBackup("ABCDE FGHIJ")).toBe("ABCDEFGHIJ");
    expect(codigoBackupValido("abc de-fgh ij")).toBe(true);
  });

  it("recusa codigo com tamanho errado", () => {
    expect(codigoBackupValido("")).toBe(false);
    expect(codigoBackupValido("ABCDE-FGHI")).toBe(false);
    expect(codigoBackupValido("ABCDE-FGHIJK")).toBe(false);
  });

  it("o lote tem o tamanho anunciado na tela", () => {
    expect(TOTAL_CODIGOS_BACKUP).toBe(10);
  });

  it("sem gerador injetado, o codigo nao sai do Math.random", () => {
    const espiao = vi.spyOn(Math, "random");
    const codigo = gerarCodigoBackup();
    expect(espiao).not.toHaveBeenCalled();
    expect(codigo).toMatch(/^[A-Z2-9]{5}-[A-Z2-9]{5}$/);
    espiao.mockRestore();
  });
});
