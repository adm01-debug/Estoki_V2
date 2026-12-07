import { beforeEach, describe, expect, it, vi } from "vitest";

const invokeFnMock = vi.fn();
vi.mock("@/lib/edge/invoke", () => ({
  invokeFn: (...args: unknown[]) => invokeFnMock(...args),
}));

import { backupService, ehBackupParcial } from "../backupService";

beforeEach(() => invokeFnMock.mockReset());

describe("backupService", () => {
  it("lista chama backup-database com acao listar e devolve os arquivos", async () => {
    const backups = [
      { nome: "backup_2026-12-05.json", tamanhoBytes: 165607, criadoEm: "2026-12-05T04:05:12Z" },
    ];
    invokeFnMock.mockResolvedValue({ backups });

    await expect(backupService.listBackups()).resolves.toEqual(backups);
    expect(invokeFnMock).toHaveBeenCalledWith("backup-database", { acao: "listar" });
  });

  it("rejeita resposta de lista fora do contrato", async () => {
    invokeFnMock.mockResolvedValue({ backups: [{ nome: 1 }] });
    await expect(backupService.listBackups()).rejects.toThrow();
  });

  it("gera backup pela edge backup-database", async () => {
    const resultado = {
      success: true,
      fileName: "backup_2026-12-07.json",
      tables: ["lotes"],
      counts: { lotes: 3 },
      falhas: [],
      timestamp: "2026-12-07T10:00:00Z",
    };
    invokeFnMock.mockResolvedValue(resultado);

    await expect(backupService.createBackup()).resolves.toEqual(resultado);
    expect(invokeFnMock).toHaveBeenCalledWith("backup-database", {});
  });

  it("propaga o erro do backup parcial e o reconhece", async () => {
    const mensagem = "Backup parcial: o arquivo foi gravado, mas faltam tabelas (lotes: x)";
    invokeFnMock.mockRejectedValueOnce(new Error(mensagem));

    await expect(backupService.createBackup()).rejects.toThrow(mensagem);
    expect(ehBackupParcial(new Error(mensagem))).toBe(true);
    expect(ehBackupParcial(new Error("Erro interno"))).toBe(false);
    expect(ehBackupParcial("Backup parcial")).toBe(false);
  });

  it("pede o link assinado pelo nome e devolve só a URL", async () => {
    invokeFnMock.mockResolvedValue({
      url: "https://x.supabase.co/sign?token=1",
      nome: "backup_2026-12-05.json",
    });

    await expect(backupService.downloadBackup("backup_2026-12-05.json")).resolves.toBe(
      "https://x.supabase.co/sign?token=1"
    );
    expect(invokeFnMock).toHaveBeenCalledWith("backup-database", {
      acao: "baixar",
      nome: "backup_2026-12-05.json",
    });
  });
});
