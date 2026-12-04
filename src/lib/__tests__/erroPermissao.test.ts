import { describe, expect, it } from "vitest";
import { mensagemDeErro } from "../erroPermissao";

describe("mensagemDeErro", () => {
  it("explica falta de permissao a partir do codigo 42501", () => {
    const erro = { code: "42501", message: "new row violates row-level security policy" };
    expect(mensagemDeErro(erro, "registrar recebimento")).toBe(
      "Seu perfil nao tem permissao para registrar recebimento. Peca a um supervisor."
    );
  });

  it("explica falta de permissao quando so a mensagem cita RLS", () => {
    const erro = new Error("new row violates row-level security policy for table lotes");
    expect(mensagemDeErro(erro, "salvar a conferencia")).toContain(
      "permissao para salvar a conferencia"
    );
  });

  it("mantem a mensagem do Error quando nao e permissao", () => {
    expect(mensagemDeErro(new Error("timeout"), "salvar")).toBe("timeout");
  });

  it("converte valor nao-Error em texto", () => {
    expect(mensagemDeErro("falhou", "salvar")).toBe("falhou");
  });
});
