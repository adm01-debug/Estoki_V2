import { z } from "zod";
import { invokeFn } from "@/lib/edge/invoke";

/**
 * Backups operacionais em JSON (bucket privado `backups`). O bucket não tem policy em
 * `storage.objects`, então o navegador não lista nem baixa direto: tudo passa pelas edges, que
 * checam o papel admin. `backup-database` gera o arquivo (corpo vazio), lista e assina o link (`acao`).
 */
const BackupArquivoSchema = z.object({
  nome: z.string(),
  tamanhoBytes: z.number(),
  criadoEm: z.string().nullable(),
});

const ListaSchema = z.object({ backups: z.array(BackupArquivoSchema) });

const ResultadoBackupSchema = z.object({
  success: z.boolean(),
  fileName: z.string(),
  tables: z.array(z.string()),
  counts: z.record(z.string(), z.number()),
  falhas: z.array(z.string()),
  timestamp: z.string(),
});

const LinkSchema = z.object({ url: z.string().url(), nome: z.string() });

export type BackupArquivo = z.infer<typeof BackupArquivoSchema>;
export type ResultadoBackup = z.infer<typeof ResultadoBackupSchema>;

/** `backup-database` grava o arquivo e depois responde 500 "Backup parcial: ..." se faltou tabela. */
export function ehBackupParcial(erro: unknown): boolean {
  return erro instanceof Error && erro.message.startsWith("Backup parcial");
}

export const backupService = {
  async listBackups(): Promise<BackupArquivo[]> {
    const resposta = await invokeFn("backup-database", { acao: "listar" });
    return ListaSchema.parse(resposta).backups;
  },

  /** `backup-database` responde 500 quando faltou tabela (backup parcial): o erro sobe como `EdgeHttpError`. */
  async createBackup(): Promise<ResultadoBackup> {
    const resposta = await invokeFn("backup-database", {});
    return ResultadoBackupSchema.parse(resposta);
  },

  /** Link assinado de 60 s que força o download (Content-Disposition: attachment). */
  async downloadBackup(nome: string): Promise<string> {
    const resposta = await invokeFn("backup-database", { acao: "baixar", nome });
    return LinkSchema.parse(resposta).url;
  },
};
